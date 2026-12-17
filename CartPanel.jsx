import React from "react";
import "../commerce/nexora-commerce.css";

export default function CartPanel({ items = [], onQuantityChange = () => {}, onRemove = () => {}, onContinue = () => {} }) {
  const total = items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0);
  return (
    <section className="nx-commerce">
      <div className="nx-commerce__heading"><div><span className="nx-commerce__eyebrow">VOTRE SÉLECTION</span><h2>Mon panier</h2><p>Vérifiez les articles avant de poursuivre.</p></div></div>
      {items.length === 0 ? <div className="nx-commerce__empty">Votre panier est vide.</div> : <>
        <div className="nx-cart-list">{items.map((item) => (
          <article className="nx-cart-row" key={item.id}>
            {item.image_url ? <img src={item.image_url} alt="" /> : <div className="nx-cart-row__placeholder">N</div>}
            <div className="nx-cart-row__info"><strong>{item.name}</strong><small>{Number(item.price || 0).toLocaleString("fr-FR")} FCFA l'unité</small>
              <div className="nx-quantity"><button type="button" aria-label="Diminuer" onClick={() => onQuantityChange(item.id, Math.max(1, Number(item.quantity || 1) - 1))}>−</button><span>{item.quantity || 1}</span><button type="button" aria-label="Augmenter" onClick={() => onQuantityChange(item.id, Number(item.quantity || 1) + 1)}>+</button></div>
            </div>
            <div className="nx-cart-row__end"><strong>{(Number(item.price || 0) * Number(item.quantity || 1)).toLocaleString("fr-FR")} FCFA</strong><button type="button" className="nx-text-button" onClick={() => onRemove(item.id)}>Supprimer</button></div>
          </article>
        ))}</div>
        <div className="nx-cart-total"><span>Total des produits</span><strong>{total.toLocaleString("fr-FR")} FCFA</strong></div>
        <p className="nx-commerce__fineprint">Les frais de livraison éventuels seront confirmés avant validation de la commande.</p>
        <button className="nx-commerce__primary" type="button" onClick={() => onContinue({ items, total })}>Continuer la commande</button>
      </>}
    </section>
  );
}
