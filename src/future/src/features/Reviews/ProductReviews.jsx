import React, { useCallback } from "react";
import ReviewList from "./ReviewList";
import { listProductReviews } from "../../services/review-service";

export default function ProductReviews({ productId }) {
  const load = useCallback(() => listProductReviews(productId), [productId]);
  return <ReviewList title="Avis sur ce produit" loadReviews={load} />;
}
