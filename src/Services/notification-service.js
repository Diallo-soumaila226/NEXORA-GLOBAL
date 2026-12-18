import { supabase } from "../lib/supabase";

const TABLE = "ng_notifications";

export async function getNotifications({ limit = 50, unreadOnly = false } = {}) {
  let query = supabase.from(TABLE).select("*").order("created_at", { ascending: false }).limit(limit);
  if (unreadOnly) query = query.is("read_at", null);
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getUnreadNotificationCount() {
  const { count, error } = await supabase
    .from(TABLE).select("id", { count: "exact", head: true }).is("read_at", null);
  if (error) throw error;
  return count ?? 0;
}

export async function markNotificationRead(id) {
  const { error } = await supabase.from(TABLE)
    .update({ read_at: new Date().toISOString() }).eq("id", id).is("read_at", null);
  if (error) throw error;
}

export async function markAllNotificationsRead() {
  const { error } = await supabase.from(TABLE)
    .update({ read_at: new Date().toISOString() }).is("read_at", null);
  if (error) throw error;
}

export async function createAdminNotification({ recipientId, type = "general", title, message, data = {} }) {
  const { data: id, error } = await supabase.rpc("ng_admin_create_notification", {
    p_recipient_id: recipientId, p_type: type, p_title: title, p_message: message, p_data: data,
  });
  if (error) throw error;
  return id;
}
