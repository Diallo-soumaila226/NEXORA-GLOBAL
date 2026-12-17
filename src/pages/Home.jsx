import { Link } from "react-router-dom";
import { ShieldCheck, Store, Truck, Users } from "lucide-react";
import ProductCard from "../components/ProductCard.jsx";
import { products } from "../data/products.js";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">LA MARKETPLACE QUI VOUS OUVRE LE MONDE</span>
          <h1>Le commerce avance.<br /><em>Avancez avec lui.</em></h1>
          <p>Découvrez des boutiques, comparez des produits et développez votre activité sur une plateforme pensée pour les acheteurs et les vendeurs.</p>
          <div className="hero-buttons"><Link className="button button-gold" to="/catalogue">Explorer le catalogue</Link><Link className="button button-outline" to="/inscription">Créer un compte</Link></div>
        </div>
        <div className="hero-panel"><span>UNE PLATEFORME</span><strong>LOCALE<br />ET<br />INTERNATIONALE</strong><small>Des opportunités à portée de main.</small></div>
      </section>
      <section className="section trust-grid">
        <div><ShieldCheck /><h3>Cadre sécurisé</h3><p>Des processus conçus pour protéger les opérations.</p></div>
        <div><Store /><h3>Vendeurs autonomes</h3><p>Chaque vendeur gère sa boutique et ses produits.</p></div>
        <div><Truck /><h3>Suivi de livraison</h3><p>Un suivi centralisé des étapes de livraison.</p></div>
        <div><Users /><h3>Communauté</h3><p>Une marketplace qui rapproche acheteurs et vendeurs.</p></div>
      </section>
      <section className="section">
        <div className="section-heading"><div><span className="eyebrow">SÉLECTION DE DÉMONSTRATION</span><h2>À découvrir</h2></div><Link to="/catalogue">Voir le catalogue →</Link></div>
        <div className="product-grid">{products.slice(0, 3).map(p => <ProductCard key={p.id} product={p} />)}</div>
        <p className="demo-note">Produits et prix fictifs de démonstration : à remplacer par le catalogue réel des vendeurs.</p>
      </section>
    </>
  );
}
