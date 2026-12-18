import { useNotifications } from "./useNotifications";
import "./notifications.css";

export default function NotificationCenter({ onOpenNotification }) {
  const { notifications, loading, error, markRead, markAllRead } = useNotifications();
  return <main className="nx-notification-page">
    <div className="nx-notification-page-heading"><div>
      <p className="nx-notification-eyebrow">NEXORA GLOBAL</p><h1>Centre de notifications</h1>
      <p>Retrouvez les informations importantes de votre compte.</p></div>
      <button type="button" className="nx-notification-primary" onClick={markAllRead}>Tout marquer comme lu</button>
    </div>
    {loading && <p className="nx-notification-state">Chargement…</p>}
    {error && <p className="nx-notification-error">{error}</p>}
    {!loading && !error && notifications.length === 0 && <div className="nx-notification-empty">Aucune notification.</div>}
    <div className="nx-notification-list nx-notification-full-list">{notifications.map(item =>
      <article key={item.id} className={`nx-notification-card ${item.is_read ? "" : "is-unread"}`}>
        <span className={`nx-notification-dot type-${item.type || "info"}`}/>
        <div className="nx-notification-copy"><strong>{item.title}</strong><p>{item.message}</p>
          <small>{new Date(item.created_at).toLocaleString("fr-FR")}</small></div>
        <div className="nx-notification-card-actions">
          {!item.is_read && <button type="button" onClick={() => markRead(item.id)}>Marquer comme lu</button>}
          {onOpenNotification && <button type="button" onClick={() => onOpenNotification(item)}>Ouvrir</button>}
        </div>
      </article>)}</div>
  </main>;
}
