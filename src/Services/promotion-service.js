import { supabase } from "../lib/supabase";

const TABLE = "ng_promotions";

/** Public, sanitized list used by the storefront banner. */
export async function listPublicPromotions() {
  const { data, error } = await supabase.rpc("ng_list_active_promotions");
  if (error) throw error;
  return data ?? [];
}

/** Admin-only list. Protect the containing route as well as the database with RLS. */
export async function listPromotions() {
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function savePromotion(promotion) {
  const code = String(promotion.code ?? "").trim().toUpperCase();
  const type = promotion.discount_type;
  const value = Number(promotion.discount_value);
  const minimum = Number(promotion.minimum_amount || 0);
  const maxUses = promotion.max_uses === "" || promotion.max_uses == null
    ? null : Number(promotion.max_uses);

  if (!/^[A-Z0-9_-]{3,40}$/.test(code)) {
    throw new Error("Le code doit contenir 3 à 40 caractères : lettres, chiffres, tiret ou soulignement.");
  }
  if (!["percent", "fixed"].includes(type) || !Number.isFinite(value) || value <= 0) {
    throw new Error("Type ou valeur de réduction invalide.");
  }
  if (type === "percent" && value > 100) throw new Error("La réduction ne peut pas dépasser 100 %.");
  if (!Number.isFinite(minimum) || minimum < 0) throw new Error("Montant minimum invalide.");
  if (maxUses !== null && (!Number.isInteger(maxUses) || maxUses < 1)) {
    throw new Error("Le nombre maximum d'utilisations doit être un entier positif.");
  }

  const payload = {
    code,
    description: String(promotion.description ?? "").trim() || null,
    discount_type: type,
    discount_value: value,
    minimum_amount: minimum,
    max_uses: maxUses,
    starts_at: promotion.starts_at || new Date().toISOString(),
    ends_at: promotion.ends_at || null,
    is_active: Boolean(promotion.is_active),
  };
  const query = promotion.id
    ? supabase.from(TABLE).update(payload).eq("id", promotion.id)
    : supabase.from(TABLE).insert(payload);
  const { data, error } = await query.select().single();
  if (error) throw error;
  return data;
}

export async function deletePromotion(id) {
  const { error } = await supabase.from(TABLE).delete().eq("id", id);
  if (error) throw error;
}

/**
 * Coupon validation is a preview only. The trusted order-creation backend
 * MUST recalculate the discount from its own authoritative order total.
 */
export async function validateCoupon(code, orderAmount = 0) {
  const amount = Number(orderAmount);
  if (!String(code ?? "").trim()) throw new Error("Saisissez un code promotionnel.");
  if (!Number.isFinite(amount) || amount < 0) throw new Error("Montant de commande invalide.");
  const { data, error } = await supabase.rpc("ng_validate_coupon", {
    p_code: String(code).trim().toUpperCase(),
    p_order_amount: amount,
  });
  if (error) throw error;
  return data;
}

// Coupon consumption is intentionally NOT exposed to browser clients.
// Call the service-role-only RPC from a trusted server when an order is
// successfully committed. See README_LOT_20.md.
