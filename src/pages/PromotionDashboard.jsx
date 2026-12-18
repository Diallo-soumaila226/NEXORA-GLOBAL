import { useEffect, useState } from "react";
import { deletePromotion, listPromotions } from "../services/promotion-service";

export default function PromotionDashboard() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);

  async function refresh() {
    setBusy(true); setError("");
    try { setItems(await listPromotions()); }
    catch (e) { setError(e.message || "Chargement impossible."); }
    finally { setBusy(false); }
  }
  useEffect(() => { refresh(); }, []);

  async function remove(id) {
    if (!window.confirm("Supprimer cette promotion ?")) return;
    try { await deletePromotion(id); await refresh(); }
    catch (e) { setError(e.message || "Suppression impossible."); }
  }

  return (
    <section className="ng-promo-panel">
      <header className="ng-promo-heading"><div><p className="ng-eyebrow">NEXORA GLOBAL</p>
        <h1>Promotions et coupons</h1><p>Suivez les codes et leurs utilisations.</p></div>
        <button onClick={refresh} className="ng-secondary-btn">Actualiser</button></header>
      {error && <p className="ng-error">{error}</p>}
      {busy ? <p>Chargement…</p> : items.length === 0 ? <p>Aucune promotion pour le moment.</p> : (
        <div className="ng-promo-table-wrap"><table className="ng-promo-table">
          <thead><tr><th>Code</th><th>Réduction</th><th>Utilisations</th><th>État</th><th>Fin</th><th>Action</th></tr></thead>
          <tbody>{items.map((p) => <tr key={p.id}>
            <td><strong>{p.code}</strong><small>{p.description}</small></td>
            <td>{p.discount_type === "percent" ? `${p.discount_value}%` : `${p.discount_value} FCFA`}</td>
            <td>{p.uses_count}{p.max_uses ? ` / ${p.max_uses}` : " / ∞"}</td>
            <td><span className={p.is_active ? "ng-status ng-on" : "ng-status"}>{p.is_active ? "Active" : "Inactive"}</span></td>
            <td>{p.ends_at ? new Date(p.ends_at).toLocaleDateString("fr-FR") : "Sans limite"}</td>
            <td><button className="ng-danger-btn" onClick={() => remove(p.id)}>Supprimer</button></td>
          </tr>)}</tbody>
        </table></div>
      )}
    </section>
  );
}
