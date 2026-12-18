/**
 * NEXORA GLOBAL — LOT 16
 * Product review service (Supabase).
 *
 * Expected table: product_reviews
 * Columns: id, product_id, user_id, rating, comment, status, created_at
 * Recommended unique constraint: (product_id, user_id)
 *
 * Pass your initialized Supabase client to each function. This keeps the
 * service independent from the location/configuration of your Supabase client.
 */

const TABLE = "product_reviews";

export async function createReview(supabase, {
  productId,
  userId,
  rating,
  comment = "",
}) {
  if (!supabase) throw new Error("Supabase client is required.");
  if (!productId || !userId) throw new Error("Product and user are required.");

  const score = Number(rating);
  if (!Number.isInteger(score) || score < 1 || score > 5) {
    throw new Error("Rating must be an integer from 1 to 5.");
  }

  const cleanComment = String(comment).trim();
  if (cleanComment.length > 2000) {
    throw new Error("Review must be 2,000 characters or fewer.");
  }

  const { data, error } = await supabase
    .from(TABLE)
    .insert({
      product_id: productId,
      user_id: userId,
      rating: score,
      comment: cleanComment,
      status: "pending",
    })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("You have already submitted a review for this product.");
    }
    throw error;
  }
  return data;
}

export async function getProductReviews(supabase, productId, {
  page = 1,
  pageSize = 10,
  includePending = false,
} = {}) {
  if (!supabase) throw new Error("Supabase client is required.");
  if (!productId) throw new Error("Product ID is required.");

  const from = Math.max(0, (page - 1) * pageSize);
  const to = from + pageSize - 1;

  let query = supabase
    .from(TABLE)
    .select("id, product_id, user_id, rating, comment, status, created_at", {
      count: "exact",
    })
    .eq("product_id", productId)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (!includePending) query = query.eq("status", "approved");

  const { data, error, count } = await query;
  if (error) throw error;

  return {
    reviews: data ?? [],
    total: count ?? 0,
    page,
    pageSize,
  };
}

export async function getReviewSummary(supabase, productId) {
  const { reviews, total } = await getProductReviews(supabase, productId, {
    page: 1,
    pageSize: 1000,
  });

  const average = total
    ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length
    : 0;

  const distribution = [1, 2, 3, 4, 5].reduce((result, star) => {
    result[star] = reviews.filter((review) => Number(review.rating) === star).length;
    return result;
  }, {});

  return {
    average: Number(average.toFixed(1)),
    total,
    distribution,
  };
}

/**
 * Admin-only moderation helper. Enforce authorization with Supabase RLS;
 * never rely on hiding this function in the client as a security boundary.
 */
export async function moderateReview(supabase, reviewId, status) {
  if (!["approved", "rejected"].includes(status)) {
    throw new Error('Status must be "approved" or "rejected".');
  }

  const { data, error } = await supabase
    .from(TABLE)
    .update({ status })
    .eq("id", reviewId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
