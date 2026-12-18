import React, { useState } from "react";
import RatingStars from "./RatingStars";
import { submitReview } from "../../services/review-service";

export default function ReviewForm({ paymentIntentId, targetType = "product", productId, onSubmitted }) {
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const review = await submitReview({
        paymentIntentId, targetType, rating, title, comment,
        productId: targetType === "product" ? productId : null,
      });
      setMessage("Merci ! Votre avis a été envoyé pour modération.");
      setTitle(""); setComment(""); setRating(5);
      onSubmitted?.(review);
    } catch (error) {
      setMessage(error.message || "Impossible d’envoyer l’avis.");
    } finally { setBusy(false); }
  }
  return (
    <form className="ng-review-form" onSubmit={handleSubmit}>
      <h3>Donner votre avis</h3>
      <label>Votre note <RatingStars value={rating} onChange={setRating} /></label>
      <label>Titre (facultatif)
        <input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label>Votre commentaire
        <textarea required minLength={5} maxLength={3000} rows={5}
          value={comment} onChange={(e) => setComment(e.target.value)}
          placeholder="Décrivez votre expérience…" />
      </label>
      <button type="submit" disabled={busy || !paymentIntentId || !comment.trim()}>
        {busy ? "Envoi…" : "Envoyer mon avis"}
      </button>
      {message && <p role="status">{message}</p>}
      <small>Un paiement confirmé est nécessaire. Votre avis sera vérifié avant publication.</small>
    </form>
  );
}
