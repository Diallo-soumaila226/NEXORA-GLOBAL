import React, { useMemo, useState } from "react";
import "../commerce/nexora-commerce.css";

export default function ShopDirectory({ shops = [], onOpenShop = () => {} }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Toutes");
  const categories = useMemo(
    () => ["Toutes", ...new Set(shops.map((shop) => shop.category).filter(Boolean))],
    [shops]
  );
  const visibleShops = shops.filter((shop) => {
    const matchesQuery = `${shop.name || ""} ${shop.description || ""}`
      .toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (category === "Toutes" || shop.category === category);
  });

  return (
    <section className="nx-commerce">
      <div className="nx-commerce__heading">
        <div>
          <span className="nx-commerce__eyebrow">NEXORA GLOBAL</span>
          <h2>Découvrir les boutiques</h2>
          <p>Explorez les vendeurs et leurs catalogues.</p>
        </div>
        <label className="nx-commerce__search">
          <span className="nx-sr-only">Rechercher une boutique</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher une boutique…" />
        </label>
      </div>
      <div className="nx-commerce__filters" aria-label="Catégories de boutiques">
        {categories.map((item) => (
          <button key={item} type="button" className={category === item ? "is-active" : ""}
            onClick={() => setCategory(item)}>{item}</button>
        ))}
      </div>
      {visibleShops.length === 0 ? (
        <p className="nx-commerce__empty">Aucune boutique ne correspond à votre recherche.</p>
      ) : (
        <div className="nx-shop-grid">
          {visibleShops.map((shop) => (
            <article className="nx-shop-card" key={shop.id}>
              <div className="nx-shop-card__cover">
                {shop.logo ? <img src={shop.logo} alt="" /> : <span>{(shop.name || "N").slice(0, 1).toUpperCase()}</span>}
              </div>
              <div className="nx-shop-card__body">
                <h3>{shop.name}</h3>
                {shop.category && <small>{shop.category}</small>}
                <p>{shop.description || "Découvrez les produits de cette boutique."}</p>
                <button type="button" onClick={() => onOpenShop(shop)}>Voir la boutique</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
