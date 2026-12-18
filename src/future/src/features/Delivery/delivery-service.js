/**
 * Supabase client must be configured by the host app and passed to
 * configureDeliveryService(supabase), or set through the factory below.
 * Never put the service-role key in browser code.
 */
let client;

export function configureDeliveryService(supabase) {
  if (!supabase) throw new Error("Client Supabase requis.");
  client = supabase;
}

function db() {
  if (!client) throw new Error("Appelez configureDeliveryService(supabase) au démarrage.");
  return client;
}

async function unwrap(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function listActiveZones() {
  return unwrap(db().from("delivery_zones").select("*").eq("is_active", true).order("city"));
}

export async function listMyAddresses() {
  return unwrap(db().from("delivery_addresses").select("*").order("created_at", { ascending: false }));
}

export async function createAddress(address) {
  return unwrap(db().from("delivery_addresses").insert(address).select().single());
}

export async function getDeliveryByTrackingNumber(trackingNumber) {
  return unwrap(db().from("deliveries").select("*")
    .eq("tracking_number", trackingNumber).single());
}

export async function getDeliveryEvents(deliveryId) {
  return unwrap(db().from("delivery_tracking").select("*")
    .eq("delivery_id", deliveryId).order("created_at", { ascending: true }));
}

export async function listSellerDeliveries(sellerId) {
  return unwrap(db().from("deliveries").select("*")
    .eq("seller_id", sellerId).order("created_at", { ascending: false }));
}

export async function listAllDeliveries() {
  // RLS must restrict results to the authenticated administrator.
  return unwrap(db().from("deliveries").select("*").order("created_at", { ascending: false }));
}
