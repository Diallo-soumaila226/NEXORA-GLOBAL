import React, { useEffect, useState } from "react";
import ReviewCard from "./ReviewCard";
import { summarizeRatings } from "../../services/review-service";
import RatingStars from "./RatingStars";

export default function ReviewList({ loadReviews, title = "Avis clients" }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setLoading(true);
    loadReviews().then((rows) => { if (active) setReviews(rows); })
      .catch((e) => { if (active) setError(e.message || "Chargement impossible"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [loadReviews]);
  const summary = summarizeRatings(reviews);
  return (
    <section className="ng-reviews">
      <h3>{title}</h3>
      {reviews.length > 0 && <div className="ng-review-summary">
        <strong>{summary.average.toFixed(1)}</strong>
        <RatingStars value={summary.average} />
        <span>{summary.count} avis</span>
      </div>}
      {loading ? <p>Chargement des avis…</p> : error ? <p role="alert">{error}</p>
        : reviews.length ? reviews.map((r) => <ReviewCard key={r.id} review={r} />)
        : <p>Pas encore d’avis publié.</p>}
    </section>
  );
}
