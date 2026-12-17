import React, { useMemo, useState } from "react";
import "../operations/nexora-operations.css";

export default function NotificationCenter({ notifications = [], onMarkRead = () => {}, onMarkAllRead = () => {} }) {
  const [showUnread, setShowUnread] = useState(false);
  const visible = useMemo(() => showUnread ? notifications.filter((item) => !item.read) : notifications, [notifications, showUnread]);
  const unreadCount = notifications.filter((item) => !item.read).length;
  return (
    <section className="nx-ops">
      <header className="nx-ops-heading"><div><span className="nx-ops-eyebrow">CENTRE DE NOTIFICATIONS</span><h2>Notifications <span className="nx-ops-count">{unreadCount}</span></h2><p>Retrouvez les informations importantes de votre compte.</p></div><button type="button" className="nx-ops-secondary" onClick={onMarkAllRead} disabled={!unreadCount}>Tout marquer comme lu</button></header>
      <label className="nx-ops-toggle"><input type="checkbox" checked={showUnread} onChange={(e) => setShowUnread(e.target.checked)} /> Afficher uniquement les non lues</label>
      {visible.length === 0 ? <p className="nx-ops-empty">Aucune notification à afficher.</p> :
        <div className="nx-notification-list">{visible.map((item) => <article className={`nx-notification ${item.read ? "" : "is-unread"}`} key={item.id}>
          <span className="nx-notification__mark">{item.read ? "✓" : "●"}</span><div className="nx-notification__content"><strong>{item.title || "Notification"}</strong><p>{item.message}</p><small>{item.created_at || ""}</small></div>
          {!item.read && <button type="button" className="nx-text-action" onClick={() => onMarkRead(item.id)}>Marquer comme lue</button>}
        </article>)}</div>}
    </section>
  );
}
