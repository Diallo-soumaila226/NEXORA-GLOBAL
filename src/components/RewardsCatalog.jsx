import React, { useEffect, useState } from 'react';
import { listRewards, redeemReward, getLoyaltySummary } from '../services/loyalty-service.js';
import LoyaltyPoints from './LoyaltyPoints.jsx';

export default function RewardsCatalog({ userId }) {
  const [rewards, setRewards] = useState([]); const [balance, setBalance] = useState(0); const [busy, setBusy] = useState(''); const [message, setMessage] = useState('');
  const refresh = async () => { const [items, summary] = await Promise.all([listRewards(), userId ? getLoyaltySummary(userId) : Promise.resolve(null)]); setRewards(items); setBalance(summary?.account?.points_balance ?? 0); };
  useEffect(() => { refresh().catch(e => setMessage(e.message || 'Impossible de charger les récompenses.')); }, [userId]);
  const redeem = async (id) => { if (!userId) return setMessage('Connectez-vous pour échanger vos points.'); if (!window.confirm('Confirmer l’échange de vos points contre cette récompense ?')) return;
    setBusy(id); setMessage(''); try { await redeemReward(id); await refresh(); setMessage('Échange effectué. Consultez votre espace fidélité pour le suivi.'); } catch (e) { setMessage(e.message || 'Échange impossible.'); } finally { setBusy(''); }
  };
  return <section className="rewards-catalog"><header><div><span className="loyalty-eyebrow">BOUTIQUE FIDÉLITÉ</span><h2>Catalogue des récompenses</h2><p>Échangez vos points contre les avantages disponibles.</p></div><LoyaltyPoints balance={balance} compact /></header>
    {message && <p className="loyalty-notice" role="status">{message}</p>}
    <div className="rewards-grid">{rewards.map(r => <article className="reward-card" key={r.id}>{r.image_url && <img src={r.image_url} alt="" loading="lazy" />}<h3>{r.title}</h3><p>{r.description}</p><div className="reward-card-footer"><b>{r.points_cost.toLocaleString('fr-FR')} pts</b><button type="button" disabled={busy === r.id || balance < r.points_cost || r.stock === 0} onClick={() => redeem(r.id)}>{busy === r.id ? 'Traitement…' : r.stock === 0 ? 'Épuisé' : 'Échanger'}</button></div>{r.stock !== null && <small>{r.stock} disponible(s)</small>}</article>)}</div>
    {!rewards.length && <p className="loyalty-status">Aucune récompense disponible actuellement.</p>}
  </section>;
}
