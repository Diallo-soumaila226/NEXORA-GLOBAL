const DEFAULT_TABLES = {
  orders: "orders",
  products: "products",
  sellers: "profiles",
  transactions: "transactions",
};

function startOfDay(value) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date.toISOString();
}

function endOfDay(value) {
  const date = new Date(value);
  date.setHours(23, 59, 59, 999);
  return date.toISOString();
}

async function readTable(supabase, table, from, to) {
  let query = supabase.from(table).select("*");
  if (from) query = query.gte("created_at", startOfDay(from));
  if (to) query = query.lte("created_at", endOfDay(to));
  const { data, error } = await query;
  if (error) return { rows: [], error: error.message };
  return { rows: data || [], error: null };
}

/**
 * Charge les données brutes d'analyse.
 * Les noms des tables sont configurables pour correspondre au schéma Supabase réel.
 * Cette fonction ne crée ni ne modifie aucune donnée.
 */
export async function loadAnalytics({
  supabase,
  from,
  to,
  tables = {},
}) {
  if (!supabase) throw new Error("Client Supabase manquant.");
  const names = { ...DEFAULT_TABLES, ...tables };
  const keys = Object.keys(names);
  const results = await Promise.all(
    keys.map(async (key) => [key, await readTable(supabase, names[key], from, to)])
  );

  return Object.fromEntries(results);
}

function amountOf(row) {
  const candidates = [
    row.total_amount,
    row.total,
    row.amount,
    row.price,
    row.subtotal,
  ];
  const value = candidates.find((item) => item !== null && item !== undefined);
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function statusOf(row) {
  return String(row.status || row.order_status || "").toLowerCase();
}

/**
 * Agrégation prudente : les champs absents valent zéro ou "inconnu".
 * À adapter si le projet utilise des noms de colonnes spécifiques.
 */
export function buildAnalytics(raw = {}) {
  const orders = raw.orders?.rows || [];
  const products = raw.products?.rows || [];
  const sellers = raw.sellers?.rows || [];
  const transactions = raw.transactions?.rows || [];

  const completed = orders.filter((row) =>
    ["completed", "delivered", "paid", "success", "successful"].includes(statusOf(row))
  );
  const pending = orders.filter((row) =>
    ["pending", "processing", "confirmed", "preparing"].includes(statusOf(row))
  );
  const cancelled = orders.filter((row) =>
    ["cancelled", "canceled", "failed", "refunded"].includes(statusOf(row))
  );

  const revenue = completed.reduce((sum, row) => sum + amountOf(row), 0);
  const transactionTotal = transactions.reduce((sum, row) => {
    const status = statusOf(row);
    return ["success", "successful", "completed", "paid"].includes(status)
      ? sum + amountOf(row)
      : sum;
  }, 0);

  const daily = new Map();
  for (const order of completed) {
    const rawDate = order.created_at || order.updated_at;
    if (!rawDate) continue;
    const key = new Date(rawDate).toISOString().slice(0, 10);
    daily.set(key, (daily.get(key) || 0) + amountOf(order));
  }

  const errors = Object.entries(raw)
    .filter(([, result]) => result?.error)
    .map(([key, result]) => `${key}: ${result.error}`);

  return {
    totals: {
      orders: orders.length,
      completedOrders: completed.length,
      pendingOrders: pending.length,
      cancelledOrders: cancelled.length,
      revenue,
      transactionTotal,
      products: products.length,
      sellers: sellers.length,
    },
    dailyRevenue: [...daily.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, total]) => ({ date, total })),
    errors,
  };
}
