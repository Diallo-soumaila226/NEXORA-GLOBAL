import React, { useEffect, useState } from 'react';
import { listMessageReports, updateReportStatus } from '../services/messaging-service';

export default function MessageAdminPanel() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  async function refresh() {
    setLoading(true); setError('');
    try { setReports(await listMessageReports()); }
    catch (e) { setError(e.message || 'Impossible de charger les signalements.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { refresh(); }, []);
  async function changeStatus(id, status) {
    try { await updateReportStatus(id, status); await refresh(); }
    catch (e) { setError(e.message || 'La mise à jour a échoué.'); }
  }
  return <section className="ng-admin-messages">
    <header><div><h1>Modération des messages</h1><p>Examinez les signalements transmis par les utilisateurs.</p></div>
      <button type="button" onClick={refresh}>Actualiser</button></header>
    {error && <p className="ng-inline-error" role="alert">{error}</p>}
    {loading ? <p>Chargement…</p> : reports.length === 0 ? <p>Aucun signalement.</p> : reports.map((r) => <article className="ng-report-card" key={r.id}>
      <div><strong>Motif : {r.reason}</strong><p>{r.message?.body || 'Message indisponible'}</p><small>{new Date(r.created_at).toLocaleString()} · {r.status}</small></div>
      <div className="ng-report-actions"><button onClick={() => changeStatus(r.id, 'reviewed')}>Marquer examiné</button>
        <button className="ng-secondary" onClick={() => changeStatus(r.id, 'dismissed')}>Classer sans suite</button>
        <button className="ng-danger" onClick={() => changeStatus(r.id, 'action_taken')}>Action effectuée</button></div>
    </article>)}
  </section>;
}
