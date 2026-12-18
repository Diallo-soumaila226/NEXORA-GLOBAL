import React, { useEffect, useState } from 'react';
import { getLoyaltySummary } from '../services/loyalty-service.js';
import LoyaltyPoints from './LoyaltyPoints.jsx';

export default function LoyaltyDashboard({ userId }) {
  const [summary, setSummary] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  useEffect(() => { let alive = true; if (!userId) { setLoading(false); return; }
    getLoyaltySummary(userId).then(v => { if (alive) setSummary(v); }).catch(e => { if (alive) setError(e.message || 'Chargement impossible.'); }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [userId]);
  if (loading) return <p className="loyalty-status">Chargement de votre fidélité…</p>;
  if (error) return <p className="loyalty-error" role="alert">{error}</p>;
  if (!userId) return <p className="loyalty-status">Connectez-vous pour consulter vos points.</p>;
  return <section className="loyalty-dashboard"><header><div><span className="loyalty-eyebrow">NEXORA GLOBAL</span><h2>Mon programme fidélité</h2><p>Chaque achat confirmé peut vous faire gagner des points.</p></div></header>
    <LoyaltyPoints balance={summary?.account?.points_balance} lifetime={summary?.account?.lifetime_points} />
    <h3>Activité récente</h3>
    {!summary?.history?.length ? <p className="loyalty-status">Aucune opération pour le moment.</p> : <ul className="loyalty-history">{summary.history.map(item => <li key={item.id}><div><b>{item.description || (item.transaction_type === 'earned' ? 'Points gagnés' : 'Points utilisés')}</b><small>{new Date(item.created_at).toLocaleString('fr-FR')}</small></div><strong className={item.points >= 0 ? 'positive' : 'negative'}>{item.points > 0 ? '+' : ''}{item.points} pts</strong></li>)}</ul>}
  </section>;
}
