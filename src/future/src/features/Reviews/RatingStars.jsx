import React from "react";

export default function RatingStars({ value = 0, onChange, size = "1.2rem", label = "Note" }) {
  const interactive = typeof onChange === "function";
  return (
    <div className="ng-rating-stars" role={interactive ? "radiogroup" : "img"}
      aria-label={`${label}: ${value} sur 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} type="button" className={`ng-star ${star <= value ? "is-active" : ""}`}
          style={{ fontSize: size }} disabled={!interactive}
          aria-label={`${star} étoile${star > 1 ? "s" : ""}`}
          aria-checked={interactive ? value === star : undefined}
          role={interactive ? "radio" : undefined}
          onClick={() => onChange?.(star)}>★</button>
      ))}
      <span className="ng-rating-number">{Number(value || 0).toFixed(1)}/5</span>
    </div>
  );
}
