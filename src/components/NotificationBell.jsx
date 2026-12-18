import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { countUnreadNotifications, subscribeToNotifications } from "../services/notification-service";
import NotificationDropdown from "./NotificationDropdown";

export default function NotificationBell() {
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let active = true;
    countUnreadNotifications().then((n) => active && setCount(n)).catch(console.error);
    const channel = subscribeToNotifications(() => {
      countUnreadNotifications().then((n) => active && setCount(n)).catch(console.error);
    });
    return () => { active = false; channel.unsubscribe(); };
  }, []);

  return (
    <div className="ng-notification-anchor">
      <button className="ng-notification-bell" type="button"
        aria-label={`Notifications, ${count} non lues`} aria-expanded={open}
        onClick={() => setOpen((v) => !v)}>
        <Bell size={21} />
        {count > 0 && <span className="ng-notification-count">{count > 99 ? "99+" : count}</span>}
      </button>
      {open && <NotificationDropdown onClose={() => setOpen(false)} />}
    </div>
  );
}
