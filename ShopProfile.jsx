import React from "react";
import "../commerce/nexora-commerce.css";

export default function ShopProfile({ shop, products = [], onAddToCart = () => {}, onBack = () => {} }) {
  if (!shop) return <section className="nx-commerce"><p>Boutique introuvable.</p><button onClick={onBack}>Retour</button></section>;
  const shopProducts = products.filter((product) => String(product.shop_id) === String(shop.id) && product.active !== false);

  return (
    <section className="nx-commerce">
      <button className="nx-commerce__back" type="button" onClick={onBack}>← Retour aux boutiques</button>
      <header className="nx-shop-profile">
        {shop.logo && <img src={shop.logo} alt="" />}
        <div><span className="nx-commerce__eyebrow">BOUTIQUE</span><h2>{shop.name}</h2><p>{shop.description}</p></div>
      </header>
      <h3 className="nx-commerce__subheading">Produits disponibles</h3>
      {shopProducts.length === 0 ? <p className="nx-commerce__empty">Cette boutique n'a pas encore publié de produit.</p> :
        <div className="nx-product-grid">
          {shopProducts.map((product) => (
            <article className="nx-product-card" key={product.id}>
              {product.image_url ? <img src={product.image_url} alt={product.name || "Produit"} /> : <div className="nx-product-card__placeholder">NEXORA</div>}
              <div className="nx-product-card__body"><h4>{product.name}</h4><p>{product.description}</p>
                <strong>{Number(product.price || 0).toLocaleString("fr-FR")} FCFA</strong>
                <button type="button" disabled={!Number(product.price)} onClick={() => onAddToCart(product)}>Ajouter au panier</button>
              </div>
            </article>
          ))}
        </div>}
    </section>
  );
}
