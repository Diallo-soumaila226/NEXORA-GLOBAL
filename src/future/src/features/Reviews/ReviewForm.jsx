import React, { useState } from "react";
import { createProductReview } from "./review-service.js";
import "./reviews.css";

export default function ReviewForm({ supabase, productId, sellerId, onSubmitted }) {
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const review = await createProductReview(supabase, { productId, sellerId, rating, title, comment });
      setMessage("Avis envoyé : il sera visible après validation.");
      setTitle(""); setComment(""); onSubmitted?.(review);
    } catch (error) { setMessage(error?.message || "Envoi impossible."); }
    finally { setBusy(false); }
  }

  return <form className="ng-review-form" onSubmit={submit}>
    <h3>Donner votre avis</h3>
    <label>Votre note</label>
    <div className="ng-review-stars" role="group" aria-label="Note sur cinq">
      {[1,2,3,4,5].map(n => <button key={n} type="button" aria-pressed={rating === n}
        className={n <= rating ? "selected" : ""} onClick={() => setRating(n)}>★</button>)}
    </div>
    <label>Titre (facultatif)<input value={title} maxLength={120} onChange={e => setTitle(e.target.value)} /></label>
    <label>Commentaire<textarea required minLength={8} maxLength={2000} rows={4}
      value={comment} onChange={e => setComment(e.target.value)} /></label>
    <button type="submit" disabled={busy}>{busy ? "Envoi…" : "Envoyer mon avis"}</button>
    {message && <p role="status">{message}</p>}
  </form>;
}
