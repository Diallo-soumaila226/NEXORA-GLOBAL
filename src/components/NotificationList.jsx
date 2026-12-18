import { useEffect, useState } from "react";
import { CheckCheck, BellRing } from "lucide-react";
import { getNotifications, markAllNotificationsRead, markNotificationRead } from "../services/notification-service";
import "../styles/notifications.css";

export default function NotificationList({ title = "Mes notifications", adminView = false }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    try { setError(""); setItems(await getNotifications({ limit: adminView ? 100 : 50 })); }
    catch (e) { setError(e.message || "Impossible de charger les notifications."); }
    finally { setLoading(false); }
  }
  useEffect(() => { refresh(); }, []);

  async function readOne(id) {
    try { await markNotificationRead(id); await refresh(); }
    catch (e) { setError(e.message); }
  }
  async function readAll() {
    try { await markAllNotificationsRead(); await refresh(); }
    catch (e) { setError(e.message); }
  }

  return (
    <section className="ng-notifications">
      <header className="ng-notifications-header">
        <div><p className="ng-eyebrow">{adminView ? "SUPERVISION" : "ESPACE PERSONNEL"}</p><h1>{title}</h1></div>
        <button className="ng-secondary-button" onClick={readAll}><CheckCheck size={16}/> Tout marquer comme lu</button>
      </header>
      {error && <p className="ng-error" role="alert">{error}</p>}
      {loading ? <p>Chargement…</p> : items.length === 0 ? (
        <div className="ng-empty"><BellRing size={28}/><p>Aucune notification pour le moment.</p></div>
      ) : (
        <div className="ng-notification-list">
          {items.map((item) => (
            <article className={`ng-notification ${item.read_at ? "" : "is-unread"}`} key={item.id}>
              <div className="ng-notification-dot" />
              <div className="ng-notification-body">
                <div className="ng-notification-meta"><strong>{item.title}</strong><time>{new Date(item.created_at).toLocaleString()}</time></div>
                <p>{item.message}</p>
                {!item.read_at && <button className="ng-text-button" onClick={() => readOne(item.id)}>Marquer comme lu</button>}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
