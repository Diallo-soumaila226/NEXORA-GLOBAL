import React, { useCallback, useEffect, useState } from "react";
import { listReviewsForModeration, moderateProductReview } from "./review-service.js";
import "./reviews.css";

export default function ReviewModeration({ supabase, canModerate = false }) {
  const [status, setStatus] = useState("pending");
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = useCallback(async () => {
    setBusy(true); setError("");
    try { setRows(await listReviewsForModeration(supabase, status)); }
    catch (e) { setError(e.message || "Chargement impossible."); }
    finally { setBusy(false); }
  }, [supabase, status]);
  useEffect(() => { if (canModerate) refresh(); }, [canModerate, refresh]);

  async function decide(row, decision) {
    try { await moderateProductReview(supabase, row.id, decision); await refresh(); }
    catch (e) { setError(e.message || "Modération impossible."); }
  }
  if (!canModerate) return <p>Accès réservé à l'administration.</p>;
  return <section className="ng-review-moderation">
    <header className="ng-review-head"><h2>Modération des avis</h2>
      <select value={status} onChange={e => setStatus(e.target.value)}>
        <option value="pending">En attente</option><option value="approved">Approuvés</option>
        <option value="rejected">Rejetés</option><option value="hidden">Masqués</option>
      </select>
    </header>
    {error && <p role="alert">{error}</p>}{busy ? <p>Chargement…</p> : rows.map(row =>
      <article className="ng-review-item" key={row.id}>
        <strong>{row.title || "Avis sans titre"} · {row.rating}/5</strong><p>{row.comment}</p>
        <small>Produit : {row.product_id}</small>
        {status === "pending" && <div className="ng-review-actions">
          <button onClick={() => decide(row, "approved")}>Approuver</button>
          <button className="danger" onClick={() => decide(row, "rejected")}>Rejeter</button>
        </div>}
        {status === "approved" && <button className="danger" onClick={() => decide(row, "hidden")}>Masquer</button>}
      </article>)}
    {!busy && !rows.length && <p>Aucun avis dans cette catégorie.</p>}
  </section>;
}
