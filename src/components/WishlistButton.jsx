import React, { useEffect, useState } from "react";
import { isInWishlist, toggleWishlist } from "./wishlist-service";
import "./wishlist.css";

/**
 * Props:
 * - supabase: initialized Supabase client
 * - userId: authenticated user's id
 * - product: { id, name/title, image/image_url, price }
 */
export default function WishlistButton({ supabase, userId, product, className = "" }) {
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    if (!supabase || !userId || !product?.id) return undefined;

    isInWishlist(supabase, userId, product.id)
      .then((value) => { if (active) setSaved(value); })
      .catch((err) => { if (active) setError(err.message || "Impossible de vérifier la liste."); });

    return () => { active = false; };
  }, [supabase, userId, product?.id]);

  async function handleClick() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const next = await toggleWishlist(supabase, userId, product, saved);
      setSaved(next);
    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="wishlist-button-wrap">
      <button
        type="button"
        className={`wishlist-button ${saved ? "is-saved" : ""} ${className}`}
        onClick={handleClick}
        disabled={busy || !userId}
        aria-pressed={saved}
        aria-label={saved ? "Retirer des favoris" : "Ajouter aux favoris"}
        title={!userId ? "Connectez-vous pour utiliser vos favoris" : undefined}
      >
        <span aria-hidden="true">{saved ? "♥" : "♡"}</span>
        <span>{busy ? "…" : saved ? "Enregistré" : "Favoris"}</span>
      </button>
      {error && <span className="wishlist-error" role="alert">{error}</span>}
    </span>
  );
}
