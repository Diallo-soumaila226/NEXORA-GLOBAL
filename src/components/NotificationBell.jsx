import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { getUnreadNotificationCount } from "../services/notification-service";
import { subscribeToNotifications } from "../services/notification-realtime";

export default function NotificationBell() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let active = true;
    let stopRealtime = () => {};

    async function start() {
      const { data, error } = await supabase.auth.getUser();
      if (error) throw error;
      const user = data.user;
      if (!user || !active) return;

      const refresh = async () => {
        try {
          const unread = await getUnreadNotificationCount();
          if (active) setCount(unread);
        } catch (err) {
          console.error("Erreur compteur notifications:", err);
        }
      };

      await refresh();
      if (active) stopRealtime = subscribeToNotifications(user.id, refresh);
    }

    start().catch(console.error);
    return () => {
      active = false;
      stopRealtime();
    };
  }, []);

  return (
    <Link className="ng-notification-bell" to="/notifications" aria-label={`Notifications, ${count} non lues`}>
      <Bell size={20} />
      {count > 0 && <span className="ng-notification-count">{count > 99 ? "99+" : count}</span>}
    </Link>
  );
}
