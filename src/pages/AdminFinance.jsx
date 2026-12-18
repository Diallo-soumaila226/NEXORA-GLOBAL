import { useCallback, useEffect, useMemo, useState } from "react";
import { getFinanceOverview, transitionWithdrawal } from "../services/financeAdmin";

const money = (value = 0) => new Intl.NumberFormat("fr-FR", {
  style: "currency", currency: "XOF", maximumFractionDigits: 0
}).format(Number(value) || 0);

const providerName = (value) => ({
  orange_money: "Orange Money", moov_money: "Moov Money", wave: "Wave"
}[value] || value);

const statusName = (value) => ({
  pending: "En attente", processing: "En cours", succeeded: "Réussi",
  failed: "Échoué", cancelled: "Annulé", refunded: "Remboursé",
  requested: "Demandé", approved: "Approuvé", paid: "Payé", rejected: "Rejeté"
}[value] || value);

export default function AdminFinance() {
  const [data, setData] = useState({ payments: [], withdrawals: [], wallets: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [notes, setNotes] = useState({});
  const [references, setReferences] = useState({});

  const refresh = useCallback(async () => {
    setError("");
    try { setData(await getFinanceOverview()); }
    catch (e) { setError(e.message || "Chargement financier impossible."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const totals = useMemo(() => {
    const settled = data.payments.filter(p => p.status === "succeeded");
    return {
      sales: settled.reduce((s, p) => s + Number(p.amount_xof || 0), 0),
      commission: settled.reduce((s, p) => s + Number(p.commission_xof || 0), 0),
      sellerNet: settled.reduce((s, p) => s + Number(p.seller_net_xof || 0), 0),
      available: data.wallets.reduce((s, w) => s + Number(w.available_xof || 0), 0),
      pending: data.withdrawals.filter(w => w.status === "requested").length,
    };
  }, [data]);

  async function act(row, action) {
    const label = action === "reject" ? "rejeter" : action === "approve" ? "approuver" :
      action === "start_processing" ? "démarrer le traitement" :
      action === "mark_paid" ? "confirmer le paiement" : "marquer comme échec";
    if (!window.confirm(`Confirmer : ${label} cette demande de ${money(row.amount_xof)} ?`)) return;
    if (action === "mark_paid" && !references[row.id]?.trim()) {
      setError("Saisissez la référence du transfert avant de confirmer le paiement.");
      return;
    }
    setBusyId(row.id); setError("");
    try {
      await transitionWithdrawal({
        id: row.id, action, note: notes[row.id] || "",
        providerReference: references[row.id] || ""
      });
      await refresh();
    } catch (e) { setError(e.message || "Action impossible."); }
    finally { setBusyId(""); }
  }

  if (loading) return <main className="ng-finance"><p>Chargement du tableau financier…</p></main>;

  return (
    <main className="ng-finance">
      <header className="ng-finance__header">
        <div><p className="ng-finance__eyebrow">NEXORA GLOBAL · ADMINISTRATION</p>
          <h1>Gestion financière</h1>
          <p>Suivi des ventes, commissions, soldes et demandes de retrait.</p></div>
        <button type="button" onClick={refresh}>Actualiser</button>
      </header>

      {error && <p className="ng-finance__error" role="alert">{error}</p>}

      <section className="ng-finance__stats" aria-label="Indicateurs financiers">
        <article><span>Ventes réglées</span><strong>{money(totals.sales)}</strong></article>
        <article><span>Commissions NEXORA</span><strong>{money(totals.commission)}</strong></article>
        <article><span>Revenus vendeurs</span><strong>{money(totals.sellerNet)}</strong></article>
        <article><span>Soldes disponibles</span><strong>{money(totals.available)}</strong></article>
        <article><span>Retraits à examiner</span><strong>{totals.pending}</strong></article>
      </section>

      <section className="ng-finance__panel">
        <div className="ng-finance__section-title"><h2>Demandes de retrait</h2>
          <span>Validation manuelle · Mobile Money</span></div>
        {data.withdrawals.length === 0 ? <p>Aucune demande de retrait.</p> :
          <div className="ng-finance__table-wrap"><table>
            <thead><tr><th>Date</th><th>Vendeur</th><th>Montant</th><th>Destination</th><th>Statut</th><th>Traitement</th></tr></thead>
            <tbody>{data.withdrawals.map(row => <tr key={row.id}>
              <td>{new Date(row.created_at).toLocaleString("fr-FR")}</td>
              <td className="ng-finance__id">{row.seller_id}</td>
              <td><strong>{money(row.amount_xof)}</strong></td>
              <td>{providerName(row.provider)}<br />{row.phone_e164}</td>
              <td><span className={`ng-finance__status is-${row.status}`}>{statusName(row.status)}</span></td>
              <td className="ng-finance__actions">
                {["requested","approved","processing"].includes(row.status) &&
                  <textarea aria-label="Note administrative" placeholder="Note (facultatif)"
                    value={notes[row.id] || ""} onChange={e => setNotes(v => ({...v,[row.id]:e.target.value}))} />}
                {row.status === "requested" && <>
                  <button disabled={busyId===row.id} onClick={() => act(row,"approve")}>Approuver</button>
                  <button className="is-danger" disabled={busyId===row.id} onClick={() => act(row,"reject")}>Rejeter</button>
                </>}
                {row.status === "approved" && <button disabled={busyId===row.id} onClick={() => act(row,"start_processing")}>Démarrer</button>}
                {row.status === "processing" && <>
                  <input aria-label="Référence du transfert" placeholder="Référence opérateur"
                    value={references[row.id] || ""} onChange={e => setReferences(v => ({...v,[row.id]:e.target.value}))} />
                  <button disabled={busyId===row.id} onClick={() => act(row,"mark_paid")}>Confirmer payé</button>
                  <button className="is-danger" disabled={busyId===row.id} onClick={() => act(row,"mark_failed")}>Échec / restituer</button>
                </>}
                {row.admin_note && <small>{row.admin_note}</small>}
                {row.provider_reference && <small>Réf. : {row.provider_reference}</small>}
              </td>
            </tr>)}</tbody>
          </table></div>}
      </section>

      <section className="ng-finance__panel">
        <div className="ng-finance__section-title"><h2>Derniers paiements</h2><span>{data.payments.length} opérations chargées au maximum</span></div>
        {data.payments.length === 0 ? <p>Aucun paiement enregistré.</p> :
          <div className="ng-finance__table-wrap"><table>
            <thead><tr><th>Date</th><th>Montant</th><th>Commission</th><th>Net vendeur</th><th>Statut</th></tr></thead>
            <tbody>{data.payments.slice(0,100).map(p => <tr key={p.id}>
              <td>{new Date(p.created_at).toLocaleString("fr-FR")}</td>
              <td>{money(p.amount_xof)}</td><td>{money(p.commission_xof)}</td>
              <td>{money(p.seller_net_xof)}</td><td>{statusName(p.status)}</td>
            </tr>)}</tbody>
          </table></div>}
      </section>
      <p className="ng-finance__notice">La commission par défaut de 30 % concerne les nouvelles intentions créées après la migration. Les paiements et transferts réels ne sont pas automatisés par ce module. Ne confirmez « payé » qu'après avoir vérifié le transfert auprès de l'opérateur.</p>
    </main>
  );
}
