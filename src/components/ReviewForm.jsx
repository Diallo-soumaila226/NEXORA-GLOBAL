import React, { useState } from "react";
import "./reviews.css";

export default function ReviewForm({
  supabase,
  productId,
  userId,
  onSubmitted,
}) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    if (!supabase || !productId || !userId) {
      setMessage("Review unavailable: product or account information is missing.");
      return;
    }

    setBusy(true);
    try {
      const { createReview } = await import("./review-service.js");
      const review = await createReview(supabase, {
        productId,
        userId,
        rating,
        comment,
      });
      setComment("");
      setRating(5);
      setMessage("Thank you! Your review has been submitted for moderation.");
      onSubmitted?.(review);
    } catch (error) {
      setMessage(error?.message || "Unable to submit your review.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="nx-review-form" onSubmit={handleSubmit}>
      <h3>Write a review</h3>
      <fieldset className="nx-rating-picker" disabled={busy}>
        <legend>Your rating</legend>
        <div className="nx-stars" role="radiogroup" aria-label="Choose a rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={rating === star}
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
              className={star <= rating ? "nx-star is-active" : "nx-star"}
              onClick={() => setRating(star)}
            >
              ★
            </button>
          ))}
        </div>
      </fieldset>

      <label className="nx-review-label" htmlFor="nx-review-comment">
        Your comments
      </label>
      <textarea
        id="nx-review-comment"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        maxLength={2000}
        rows={5}
        placeholder="Share your experience with this product..."
        disabled={busy}
      />
      <div className="nx-review-meta">{comment.length}/2000</div>

      <button className="nx-review-submit" type="submit" disabled={busy}>
        {busy ? "Submitting..." : "Submit review"}
      </button>
      {message && <p className="nx-review-message" role="status">{message}</p>}
    </form>
  );
}
