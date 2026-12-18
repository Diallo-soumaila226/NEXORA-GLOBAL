import { useState } from "react";
import { Bell, CheckCheck, X } from "lucide-react";
import { useNotifications } from "./useNotifications";
import "./notifications.css";

export default function NotificationBell({ onOpenNotification }) {
  const [open, setOpen] = useState(false);
  const { notifications, unreadCount, loading, error, markRead, markAllRead } = useNotifications();

  async function select(item) {
    if (!item.is_read) await markRead(item.id);
    onOpenNotification?.(item);
    setOpen(false);
  }

  return <div className="nx-notification-root">
    <button type="button" className="nx-notification-bell" aria-label={`Notifications : ${unreadCount} non lues`}
      aria-expanded={open} onClick={() => setOpen(v => !v)}>
      <Bell size={20}/>{unreadCount > 0 && <span className="nx-notification-count">{unreadCount > 99 ? "99+" : unreadCount}</span>}
    </button>
    {open && <section className="nx-notification-popover" aria-label="Centre de notifications">
      <header className="nx-notification-header">
        <div><strong>Notifications</strong><small>{unreadCount} non lue(s)</small></div>
        <div className="nx-notification-actions">
          <button type="button" onClick={markAllRead} title="Tout marquer comme lu"><CheckCheck size={17}/></button>
          <button type="button" onClick={() => setOpen(false)} title="Fermer"><X size={17}/></button>
        </div>
      </header>
      {loading && <p className="nx-notification-state">Chargement…</p>}
      {error && <p className="nx-notification-error">{error}</p>}
      {!loading && !error && notifications.length === 0 && <p className="nx-notification-state">Aucune notification.</p>}
      <div className="nx-notification-list">{notifications.map(item =>
        <button type="button" key={item.id} className={`nx-notification-item ${item.is_read ? "" : "is-unread"}`}
          onClick={() => select(item)}>
          <span className={`nx-notification-dot type-${item.type || "info"}`}/>
          <span className="nx-notification-copy"><strong>{item.title}</strong><span>{item.message}</span>
            <small>{new Date(item.created_at).toLocaleString("fr-FR")}</small></span>
        </button>)}</div>
    </section>}
  </div>;
}
