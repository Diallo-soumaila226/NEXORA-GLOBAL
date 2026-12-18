const TABLE = "product_reviews";

export async function listProductReviews(supabase, productId, approvedOnly = true) {
  if (!supabase || !productId) throw new Error("Client Supabase et produit requis.");
  let q = supabase.from(TABLE).select("*").eq("product_id", productId).order("created_at", { ascending: false });
  if (approvedOnly) q = q.eq("status", "approved");
  const { data, error } = await q;
  if (error) throw error;
  return data || [];
}

export async function createProductReview(supabase, input) {
  const { productId, sellerId = null, rating, title = "", comment } = input;
  if (!supabase || !productId) throw new Error("Client Supabase et produit requis.");
  if (!Number.isInteger(Number(rating)) || rating < 1 || rating > 5) throw new Error("La note doit être entre 1 et 5.");
  const text = String(comment || "").trim();
  if (text.length < 8 || text.length > 2000) throw new Error("L'avis doit contenir entre 8 et 2 000 caractères.");
  const { data: auth } = await supabase.auth.getUser();
  if (!auth?.user) throw new Error("Connectez-vous pour déposer un avis.");
  const { data, error } = await supabase.from(TABLE).insert({
    product_id: productId, seller_id: sellerId, user_id: auth.user.id,
    rating: Number(rating), title: String(title).trim().slice(0, 120),
    comment: text, status: "pending"
  }).select("*").single();
  if (error) throw error;
  return data;
}

export async function reportProductReview(supabase, reviewId, reason) {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth?.user) throw new Error("Connectez-vous pour signaler un avis.");
  const clean = String(reason || "").trim();
  if (clean.length < 5) throw new Error("Précisez le motif du signalement.");
  const { error } = await supabase.from("review_reports").insert({
    review_id: reviewId, reporter_id: auth.user.id, reason: clean.slice(0, 500), status: "open"
  });
  if (error) throw error;
}

export async function listReviewsForModeration(supabase, status = "pending") {
  const { data, error } = await supabase.from(TABLE).select("*").eq("status", status).order("created_at");
  if (error) throw error;
  return data || [];
}

export async function moderateProductReview(supabase, reviewId, status, note = "") {
  if (!["approved", "rejected", "hidden"].includes(status)) throw new Error("Décision invalide.");
  const { data: auth } = await supabase.auth.getUser();
  if (!auth?.user) throw new Error("Session requise.");
  const { data, error } = await supabase.from(TABLE).update({
    status, moderation_note: String(note).slice(0, 500),
    moderated_by: auth.user.id, moderated_at: new Date().toISOString()
  }).eq("id", reviewId).select("*").single();
  if (error) throw error;
  return data;
}

export function summarizeReviews(rows = []) {
  const valid = rows.filter(r => Number(r.rating) >= 1 && Number(r.rating) <= 5);
  return {
    count: valid.length,
    average: valid.length ? Math.round(valid.reduce((s, r) => s + Number(r.rating), 0) / valid.length * 10) / 10 : 0,
    distribution: [5, 4, 3, 2, 1].map(rating => ({ rating, count: valid.filter(r => Number(r.rating) === rating).length }))
  };
}
