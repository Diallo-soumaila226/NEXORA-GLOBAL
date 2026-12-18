import { supabase } from "../lib/supabase";

/** Écoute uniquement les notifications du compte connecté. Retourne une fonction unsubscribe. */
export function subscribeToNotifications(userId, onChange) {
  if (!userId) return () => {};
  const channel = supabase
    .channel(`ng-notifications-${userId}`)
    .on("postgres_changes", {
      event: "*", schema: "public", table: "ng_notifications",
      filter: `recipient_id=eq.${userId}`,
    }, onChange)
    .subscribe();
  return () => { supabase.removeChannel(channel); };
}
