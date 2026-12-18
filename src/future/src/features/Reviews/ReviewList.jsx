import React, { useEffect, useState } from "react";
import { listProductReviews, summarizeReviews, reportProductReview } from "./review-service.js";
import "./reviews.css";

export default function ReviewList({ supabase, productId }) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setLoading(true);
    listProductReviews(supabase, productId).then(data => { if (active) setRows(data); })
      .catch(e => { if (active) setError(e.message || "Chargement impossible."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [supabase, productId]);

  async function report(row) {
    const reason = window.prompt("Motif du signalement ?");
    if (!reason) return;
    try { await reportProductReview(supabase, row.id, reason); window.alert("Signalement envoyé."); }
    catch (e) { window.alert(e.message || "Signalement impossible."); }
  }

  if (loading) return <p>Chargement des avis…</p>;
  if (error) return <p role="alert">{error}</p>;
  const summary = summarizeReviews(rows);
  return <section className="ng-review-list">
    <header className="ng-review-summary"><strong>{summary.average.toFixed(1)} / 5 ★</strong><span>{summary.count} avis publiés</span></header>
    {!rows.length ? <p>Aucun avis publié pour ce produit.</p> : rows.map(row =>
      <article className="ng-review-item" key={row.id}>
        <div className="ng-review-head"><strong>{row.reviewer_name || "Client NEXORA"}</strong><span>{"★".repeat(row.rating)}{"☆".repeat(5-row.rating)}</span></div>
        {row.title && <h4>{row.title}</h4>}<p>{row.comment}</p>
        <small>{row.created_at ? new Date(row.created_at).toLocaleDateString("fr-FR") : ""}</small>
        <button type="button" className="ng-review-report" onClick={() => report(row)}>Signaler cet avis</button>
      </article>)}
  </section>;
}
