import React, { useEffect, useState } from "react";
import { getReviewSummary } from "./review-service.js";
import "./reviews.css";

export default function ReviewSummary({ supabase, productId, refreshKey = 0 }) {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    if (!supabase || !productId) {
      setError("Rating summary unavailable.");
      return () => { active = false; };
    }

    getReviewSummary(supabase, productId)
      .then((result) => { if (active) setSummary(result); })
      .catch((err) => { if (active) setError(err?.message || "Could not load rating."); });

    return () => { active = false; };
  }, [supabase, productId, refreshKey]);

  if (error) return <p className="nx-review-muted">{error}</p>;
  if (!summary) return <p className="nx-review-muted">Loading rating...</p>;

  return (
    <section className="nx-review-summary" aria-label="Product rating summary">
      <div className="nx-review-average">{summary.average.toFixed(1)}</div>
      <div>
        <div className="nx-stars-static" aria-label={`${summary.average} out of 5 stars`}>
          {"★".repeat(Math.round(summary.average))}{"☆".repeat(5 - Math.round(summary.average))}
        </div>
        <p>{summary.total} {summary.total === 1 ? "review" : "reviews"}</p>
      </div>
    </section>
  );
}
