import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listNotifications, markNotificationRead, markAllNotificationsRead } from "../services/notification-service";

export default function NotificationDropdown({ onClose }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    setLoading(true); setError("");
    try { setItems(await listNotifications({ limit: 8 })); }
    catch (e) { setError(e.message || "Chargement impossible."); }
    finally { setLoading(false); }
  }
  useEffect(() => { refresh(); }, []);

  async function readOne(item) {
    if (!item.read_at) {
      try { await markNotificationRead(item.id); await refresh(); }
      catch (e) { setError(e.message); }
    }
  }
  async function readAll() {
    try { await markAllNotificationsRead(); await refresh(); }
    catch (e) { setError(e.message); }
  }

  return (
    <section className="ng-notification-dropdown" aria-label="Notifications récentes">
      <header><strong>Notifications</strong><button type="button" onClick={onClose} aria-label="Fermer">×</button></header>
      <div className="ng-notification-actions"><button type="button" onClick={readAll}>Tout marquer comme lu</button></div>
      {loading ? <p className="ng-notification-empty">Chargement…</p> :
        error ? <p className="ng-notification-error">{error}</p> :
        items.length === 0 ? <p className="ng-notification-empty">Aucune notification.</p> :
        items.map((item) => (
          <article key={item.id} className={`ng-notification-item ${item.read_at ? "" : "is-unread"}`}>
            <button type="button" className="ng-notification-item-main" onClick={() => readOne(item)}>
              <strong>{item.title}</strong><span>{item.message}</span>
              <time>{new Date(item.created_at).toLocaleString("fr-FR")}</time>
            </button>
            {item.link && <Link to={item.link} onClick={onClose}>Ouvrir</Link>}
          </article>
        ))}
      <footer><Link to="/notifications" onClick={onClose}>Voir toutes les notifications</Link></footer>
    </section>
  );
}
