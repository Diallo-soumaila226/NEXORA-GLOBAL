import { useCallback, useEffect, useState } from "react";
import { countUnreadNotifications, listNotifications, markAllNotificationsRead, markNotificationRead } from "./notification-service";

export function useNotifications({ refreshMs = 45000 } = {}) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      setError("");
      const [items, count] = await Promise.all([listNotifications(), countUnreadNotifications()]);
      setNotifications(items);
      setUnreadCount(count);
    } catch (e) {
      setError(e?.message || "Impossible de charger les notifications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    if (!refreshMs) return undefined;
    const timer = window.setInterval(refresh, refreshMs);
    return () => window.clearInterval(timer);
  }, [refresh, refreshMs]);

  const markRead = useCallback(async (id) => {
    await markNotificationRead(id);
    await refresh();
  }, [refresh]);

  const markAllRead = useCallback(async () => {
    await markAllNotificationsRead();
    await refresh();
  }, [refresh]);

  return { notifications, unreadCount, loading, error, refresh, markRead, markAllRead };
}
