import { supabase } from "../lib/supabase";

export async function submitReview({
  paymentIntentId, targetType, rating, comment, productId = null,
  title = null, photoUrls = [],
}) {
  const { data, error } = await supabase.rpc("ng_submit_review", {
    p_payment_intent_id: paymentIntentId,
    p_target_type: targetType,
    p_rating: rating,
    p_comment: comment,
    p_product_id: productId,
    p_title: title,
    p_photo_urls: photoUrls,
  });
  if (error) throw error;
  return data;
}

export async function listProductReviews(productId, { limit = 30 } = {}) {
  const { data, error } = await supabase
    .from("ng_reviews").select("*")
    .eq("target_type", "product").eq("product_id", String(productId))
    .eq("status", "published").order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function listSellerReviews(sellerId, { limit = 30 } = {}) {
  const { data, error } = await supabase
    .from("ng_reviews").select("*")
    .eq("target_type", "seller").eq("seller_id", sellerId)
    .eq("status", "published").order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function listReviewsForModeration(status = "pending") {
  const { data, error } = await supabase.from("ng_reviews").select("*")
    .eq("status", status).order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function moderateReview(reviewId, status, note = "") {
  const { error } = await supabase.rpc("ng_admin_moderate_review", {
    p_review_id: reviewId, p_status: status, p_note: note,
  });
  if (error) throw error;
}

export function summarizeRatings(reviews = []) {
  if (!reviews.length) return { average: 0, count: 0, distribution: [0, 0, 0, 0, 0] };
  const distribution = [0, 0, 0, 0, 0];
  let total = 0;
  for (const review of reviews) {
    const value = Number(review.rating);
    if (value >= 1 && value <= 5) {
      distribution[value - 1] += 1;
      total += value;
    }
  }
  return {
    average: total / reviews.length,
    count: reviews.length,
    distribution,
  };
}
