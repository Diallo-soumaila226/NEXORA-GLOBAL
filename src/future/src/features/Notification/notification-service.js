import { supabase } from "../../lib/supabase";

function client() {
  if (!supabase) throw new Error("Supabase n'est pas configuré.");
  return supabase;
}

export async function listNotifications({ limit = 30, unreadOnly = false } = {}) {
  let q = client().from("user_notifications")
    .select("id,user_id,title,message,type,entity_type,entity_id,is_read,created_at")
    .order("created_at", { ascending: false })
    .limit(Math.min(Math.max(Number(limit) || 30, 1), 100));
  if (unreadOnly) q = q.eq("is_read", false);
  const { data, error } = await q;
  if (error) throw error;
  return data || [];
}

export async function countUnreadNotifications() {
  const { count, error } = await client().from("user_notifications")
    .select("id", { count: "exact", head: true }).eq("is_read", false);
  if (error) throw error;
  return count || 0;
}

export async function markNotificationRead(id) {
  const { data, error } = await client().from("user_notifications")
    .update({ is_read: true }).eq("id", id).select("id").single();
  if (error) throw error;
  return data;
}

export async function markAllNotificationsRead() {
  const { error } = await client().from("user_notifications")
    .update({ is_read: true }).eq("is_read", false);
  if (error) throw error;
}

export async function deleteNotification(id) {
  const { error } = await client().from("user_notifications").delete().eq("id", id);
  if (error) throw error;
}

// À exécuter côté serveur de confiance uniquement, jamais avec service_role dans le navigateur.
export async function createNotification(payload) {
  const { data, error } = await client().from("user_notifications").insert({
    user_id: payload.userId, title: payload.title, message: payload.message,
    type: payload.type || "info", entity_type: payload.entityType || null,
    entity_id: payload.entityId || null
  }).select().single();
  if (error) throw error;
  return data;
}
