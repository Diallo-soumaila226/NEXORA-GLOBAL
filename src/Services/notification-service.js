import { supabase } from "../lib/supabase";

const TABLE = "ng_notifications";

export async function listNotifications({ limit = 30, unreadOnly = false } = {}) {
  let query = supabase.from(TABLE).select("*").order("created_at", { ascending: false }).limit(limit);
  if (unreadOnly) query = query.is("read_at", null);
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function countUnreadNotifications() {
  const { count, error } = await supabase
    .from(TABLE).select("id", { count: "exact", head: true }).is("read_at", null);
  if (error) throw error;
  return count ?? 0;
}

export async function markNotificationRead(id) {
  const { data, error } = await supabase.from(TABLE)
    .update({ read_at: new Date().toISOString() }).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function markAllNotificationsRead() {
  const { error } = await supabase.from(TABLE)
    .update({ read_at: new Date().toISOString() }).is("read_at", null);
  if (error) throw error;
}

export async function createNotification({ userId, role, type, title, message, link = null, metadata = {} }) {
  if (!userId || !title || !message) throw new Error("Destinataire, titre et message sont obligatoires.");
  const { data, error } = await supabase.from(TABLE).insert({
    user_id: userId, target_role: role ?? null, type: type ?? "info",
    title, message, link, metadata
  }).select().single();
  if (error) throw error;
  return data;
}

export function subscribeToNotifications(onChange) {
  return supabase.channel(`ng-notifications-${crypto.randomUUID()}`)
    .on("postgres_changes", {
      event: "*", schema: "public", table: TABLE
    }, onChange)
    .subscribe();
}
