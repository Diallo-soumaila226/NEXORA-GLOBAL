import React, { useCallback, useEffect, useState } from "react";
import { listReviewsForModeration, moderateReview } from "../../services/review-service";

export default function AdminReviews() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("pending");
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try { setRows(await listReviewsForModeration(status)); setError(""); }
    catch (e) { setError(e.message || "Accès refusé ou chargement impossible"); }
  }, [status]);
  useEffect(() => { refresh(); }, [refresh]);
  async function decide(id, decision) {
    setBusyId(id); setError("");
    try { await moderateReview(id, decision); await refresh(); }
    catch (e) { setError(e.message || "Modération impossible"); }
    finally { setBusyId(""); }
  }
  return (
    <main className="ng-admin-reviews">
      <h1>Modération des avis</h1>
      <label>Filtrer
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="pending">En attente</option>
          <option value="published">Publiés</option>
        </select>
      </label>
      {error && <p role="alert">{error}</p>}
      {!rows.length ? <p>Aucun avis dans cette catégorie.</p> : rows.map((r) => (
        <article className="ng-review-card" key={r.id}>
          <strong>{r.target_type === "seller" ? "Vendeur" : `Produit ${r.product_id}`}</strong>
          <p>Note : {r.rating}/5 · Commande : {r.order_id}</p>
          <p>{r.comment}</p>
          {status === "pending" && <div className="ng-review-actions">
            <button disabled={busyId === r.id} onClick={() => decide(r.id, "published")}>Publier</button>
            <button disabled={busyId === r.id} className="ng-danger"
              onClick={() => decide(r.id, "rejected")}>Rejeter</button>
          </div>}
        </article>
      ))}
    </main>
  );
}
