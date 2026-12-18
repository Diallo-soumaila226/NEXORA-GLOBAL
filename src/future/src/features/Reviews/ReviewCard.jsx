import React from "react";
import RatingStars from "./RatingStars";

export default function ReviewCard({ review }) {
  const date = review.created_at
    ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(new Date(review.created_at))
    : "";
  return (
    <article className="ng-review-card">
      <div className="ng-review-card__top">
        <RatingStars value={Number(review.rating)} />
        <time>{date}</time>
      </div>
      {review.title && <h4>{review.title}</h4>}
      <p>{review.comment}</p>
      {review.photo_urls?.length > 0 && (
        <div className="ng-review-photos">
          {review.photo_urls.map((url) => (
            <a key={url} href={url} target="_blank" rel="noreferrer">
              <img src={url} alt="Photo jointe à l’avis" loading="lazy" />
            </a>
          ))}
        </div>
      )}
      <small className="ng-verified">✓ Achat vérifié</small>
    </article>
  );
}
