import React, { useCallback } from "react";
import ReviewList from "./ReviewList";
import { listSellerReviews } from "../../services/review-service";

export default function SellerReviews({ sellerId }) {
  const load = useCallback(() => listSellerReviews(sellerId), [sellerId]);
  return <ReviewList title="Évaluations du vendeur" loadReviews={load} />;
}
