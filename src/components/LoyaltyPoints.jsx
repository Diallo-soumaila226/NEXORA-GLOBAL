import React from 'react';

export default function LoyaltyPoints({ balance = 0, lifetime = 0, compact = false }) {
  return (
    <section className={`loyalty-points ${compact ? 'is-compact' : ''}`} aria-label="Solde de fidélité">
      <div><span className="loyalty-eyebrow">Mon solde fidélité</span><strong>{Number(balance).toLocaleString('fr-FR')} pts</strong></div>
      {!compact && <div className="loyalty-lifetime"><span>Points cumulés</span><b>{Number(lifetime).toLocaleString('fr-FR')}</b></div>}
    </section>
  );
}
