import React, { useMemo, useState } from "react";
import "../operations/nexora-operations.css";

export default function TransactionHistory({ transactions = [] }) {
  const [filter, setFilter] = useState("all");
  const filtered = useMemo(() => transactions.filter((tx) => filter === "all" || tx.type === filter), [transactions, filter]);
  const money = (amount) => `${Number(amount || 0).toLocaleString("fr-FR")} FCFA`;
  return (
    <section className="nx-ops">
      <header className="nx-ops-heading"><div><span className="nx-ops-eyebrow">ESPACE FINANCIER</span><h2>Historique des transactions</h2><p>Consultez les mouvements enregistrés sur votre compte.</p></div></header>
      <div className="nx-ops-filters"><label>Type de transaction<select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">Toutes</option><option value="sale">Ventes</option><option value="commission">Commissions</option><option value="payout">Retraits</option><option value="premium">Abonnements premium</option><option value="refund">Remboursements</option></select></label></div>
      {filtered.length === 0 ? <p className="nx-ops-empty">Aucune transaction disponible.</p> :
        <div className="nx-ops-table-wrap"><table className="nx-ops-table"><thead><tr><th>Date</th><th>Référence</th><th>Type</th><th>Montant</th><th>Statut</th></tr></thead><tbody>{filtered.map((tx) => <tr key={tx.id}><td>{tx.created_at || "—"}</td><td>{tx.reference || tx.id}</td><td>{tx.type_label || tx.type}</td><td className="nx-ops-amount">{money(tx.amount)}</td><td><span className={`nx-ops-status status-${tx.status || "pending"}`}>{tx.status_label || tx.status || "En attente"}</span></td></tr>)}</tbody></table></div>}
      <p className="nx-ops-footnote">Cet écran affiche uniquement les transactions transmises dans la propriété <code>transactions</code>. Il ne déclenche aucun transfert d'argent.</p>
    </section>
  );
}
