/**
 * Wishlist service for Supabase.
 * Pass your initialized Supabase client to each function.
 *
 * Expected table: public.wishlist_items
 * Columns: id, user_id, product_id, product_name, product_image, product_price, created_at
 */
const TABLE = "wishlist_items";

function requireValue(value, name) {
  if (value === undefined || value === null || value === "") {
    throw new Error(`${name} is required.`);
  }
}

export async function getWishlist(supabase, userId) {
  requireValue(supabase, "supabase");
  requireValue(userId, "userId");

  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function addToWishlist(supabase, userId, product) {
  requireValue(supabase, "supabase");
  requireValue(userId, "userId");
  requireValue(product?.id, "product.id");

  const row = {
    user_id: userId,
    product_id: String(product.id),
    product_name: product.name ?? product.title ?? "Produit",
    product_image: product.image ?? product.image_url ?? null,
    product_price: product.price ?? null,
  };

  const { data, error } = await supabase
    .from(TABLE)
    .upsert(row, { onConflict: "user_id,product_id" })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function removeFromWishlist(supabase, userId, productId) {
  requireValue(supabase, "supabase");
  requireValue(userId, "userId");
  requireValue(productId, "productId");

  const { error } = await supabase
    .from(TABLE)
    .delete()
    .eq("user_id", userId)
    .eq("product_id", String(productId));

  if (error) throw error;
}

export async function isInWishlist(supabase, userId, productId) {
  requireValue(supabase, "supabase");
  requireValue(userId, "userId");
  requireValue(productId, "productId");

  const { data, error } = await supabase
    .from(TABLE)
    .select("id")
    .eq("user_id", userId)
    .eq("product_id", String(productId))
    .maybeSingle();

  if (error) throw error;
  return Boolean(data);
}

export async function toggleWishlist(supabase, userId, product, currentlySaved) {
  if (currentlySaved) {
    await removeFromWishlist(supabase, userId, product.id);
    return false;
  }
  await addToWishlist(supabase, userId, product);
  return true;
}
