import React, { useEffect, useState } from "react";
import { getProductReviews } from "./review-service.js";
import "./reviews.css";

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

export default function ReviewList({
  supabase,
  productId,
  refreshKey = 0,
  pageSize = 10,
}) {
  const [reviews, setReviews] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      if (!supabase || !productId) {
        setError("Reviews are unavailable.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError("");
      try {
        const result = await getProductReviews(supabase, productId, { page, pageSize });
        if (active) {
          setReviews(result.reviews);
          setTotal(result.total);
        }
      } catch (err) {
        if (active) setError(err?.message || "Could not load reviews.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [supabase, productId, page, pageSize, refreshKey]);

  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  if (loading) return <p className="nx-review-muted">Loading reviews...</p>;
  if (error) return <p className="nx-review-error" role="alert">{error}</p>;

  return (
    <section className="nx-review-list" aria-label="Customer reviews">
      <h3>Customer reviews <span>({total})</span></h3>
      {reviews.length === 0 ? (
        <p className="nx-review-muted">No approved reviews yet. Be the first to review this product.</p>
      ) : (
        reviews.map((review) => (
          <article className="nx-review-item" key={review.id}>
            <div className="nx-review-item-top">
              <span className="nx-stars-static" aria-label={`${review.rating} out of 5 stars`}>
                {"★".repeat(Number(review.rating))}{"☆".repeat(5 - Number(review.rating))}
              </span>
              <time dateTime={review.created_at}>{formatDate(review.created_at)}</time>
            </div>
            {review.comment && <p>{review.comment}</p>}
          </article>
        ))
      )}
      {pageCount > 1 && (
        <nav className="nx-review-pagination" aria-label="Review pages">
          <button type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1}>
            Previous
          </button>
          <span>Page {page} of {pageCount}</span>
          <button type="button" onClick={() => setPage((value) => Math.min(pageCount, value + 1))} disabled={page === pageCount}>
            Next
          </button>
        </nav>
      )}
    </section>
  );
}
