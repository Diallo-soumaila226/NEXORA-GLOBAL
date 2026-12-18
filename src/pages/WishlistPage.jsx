import React, { useEffect, useState } from "react";
import { getWishlist, removeFromWishlist } from "./wishlist-service";
import "./wishlist.css";

/**
 * Props:
 * - supabase: initialized Supabase client
 * - userId: authenticated user's id
 * - onProductClick: optional callback receiving the saved wishlist row
 */
export default function WishlistPage({ supabase, userId, onProductClick }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadWishlist() {
    if (!supabase || !userId) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      setItems(await getWishlist(supabase, userId));
    } catch (err) {
      setError(err.message || "Impossible de charger vos favoris.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWishlist();
    // Supabase client and user id define the data scope.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase, userId]);

  async function handleRemove(productId) {
    try {
      await removeFromWishlist(supabase, userId, productId);
      setItems((current) => current.filter((item) => item.product_id !== String(productId)));
    } catch (err) {
      setError(err.message || "Suppression impossible.");
    }
  }

  if (!userId) {
    return <main className="wishlist-page"><div className="wishlist-empty">
      <h1>Ma liste de souhaits</h1>
      <p>Connectez-vous pour retrouver vos produits favoris.</p>
    </div></main>;
  }

  return (
    <main className="wishlist-page">
      <header className="wishlist-header">
        <div>
          <p className="wishlist-eyebrow">Votre sélection</p>
          <h1>Ma liste de souhaits</h1>
          <p>{items.length} produit{items.length > 1 ? "s" : ""} enregistré{items.length > 1 ? "s" : ""}</p>
        </div>
        <button type="button" className="wishlist-refresh" onClick={loadWishlist}>Actualiser</button>
      </header>

      {error && <p className="wishlist-alert" role="alert">{error}</p>}
      {loading ? <p className="wishlist-state">Chargement de vos favoris…</p> :
        items.length === 0 ? <div className="wishlist-empty">
          <div className="wishlist-empty-icon" aria-hidden="true">♡</div>
          <h2>Votre liste est vide</h2>
          <p>Ajoutez des produits à vos favoris pour les retrouver ici.</p>
        </div> :
        <div className="wishlist-grid">
          {items.map((item) => (
            <article className="wishlist-card" key={item.id}>
              <button
                type="button"
                className="wishlist-card-main"
                onClick={() => onProductClick?.(item)}
                disabled={!onProductClick}
              >
                {item.product_image ?
                  <img src={item.product_image} alt={item.product_name} className="wishlist-product-image" /> :
                  <div className="wishlist-image-placeholder" aria-hidden="true">♡</div>}
                <span className="wishlist-product-name">{item.product_name}</span>
                {item.product_price != null && <span className="wishlist-product-price">{item.product_price}</span>}
              </button>
              <button type="button" className="wishlist-remove" onClick={() => handleRemove(item.product_id)}>
                Retirer
              </button>
            </article>
          ))}
        </div>}
    </main>
  );
}
