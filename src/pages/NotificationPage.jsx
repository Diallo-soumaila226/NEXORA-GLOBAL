import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listNotifications, markNotificationRead, markAllNotificationsRead } from "../services/notification-service";

export default function NotificationPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    setLoading(true); setError("");
    try { setItems(await listNotifications({ limit: 100 })); }
    catch (e) { setError(e.message || "Impossible de charger les notifications."); }
    finally { setLoading(false); }
  }
  useEffect(() => { refresh(); }, []);

  async function markRead(id) {
    try { await markNotificationRead(id); await refresh(); }
    catch (e) { setError(e.message); }
  }
  async function markAll() {
    try { await markAllNotificationsRead(); await refresh(); }
    catch (e) { setError(e.message); }
  }

  return (
    <main className="ng-notification-page">
      <div className="ng-notification-page-heading">
        <div><p className="ng-eyebrow">NEXORA GLOBAL</p><h1>Mes notifications</h1>
          <p>Commandes, ventes, paiements et activité de votre compte.</p></div>
        <button type="button" onClick={markAll}>Tout marquer comme lu</button>
      </div>
      {loading && <p>Chargement…</p>}
      {error && <p className="ng-notification-error">{error}</p>}
      {!loading && !error && items.length === 0 && <p className="ng-notification-empty">Vous n'avez aucune notification.</p>}
      <div className="ng-notification-list">
        {items.map((item) => (
          <article key={item.id} className={`ng-notification-card ${item.read_at ? "" : "is-unread"}`}>
            <div><span className={`ng-notification-type type-${item.type}`}>{item.type}</span>
              <h2>{item.title}</h2><p>{item.message}</p>
              <time>{new Date(item.created_at).toLocaleString("fr-FR")}</time></div>
            <div className="ng-notification-card-actions">
              {!item.read_at && <button type="button" onClick={() => markRead(item.id)}>Marquer comme lu</button>}
              {item.link && <Link to={item.link}>Consulter</Link>}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
