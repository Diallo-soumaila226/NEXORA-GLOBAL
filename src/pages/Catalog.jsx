import { useMemo, useState } from "react";
import ProductCard from "../components/ProductCard.jsx";
import { products } from "../data/products.js";

export default function Catalog() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Toutes");
  const categories = ["Toutes", ...new Set(products.map(p => p.category))];
  const visible = useMemo(() => products.filter(p =>
    (category === "Toutes" || p.category === category) &&
    (p.name + " " + p.description + " " + p.seller).toLowerCase().includes(search.toLowerCase())
  ), [search, category]);
  return <section className="section page-section">
    <span className="eyebrow">DÉCOUVREZ LES BOUTIQUES</span><h1 className="page-title">Catalogue</h1>
    <div className="catalog-controls"><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un produit..." aria-label="Rechercher un produit" /><select value={category} onChange={e => setCategory(e.target.value)} aria-label="Filtrer par catégorie">{categories.map(c => <option key={c}>{c}</option>)}</select></div>
    {visible.length ? <div className="product-grid">{visible.map(p => <ProductCard key={p.id} product={p} />)}</div> : <p>Aucun produit ne correspond à cette recherche.</p>}
    <p className="demo-note">Catalogue de démonstration uniquement. Les produits affichés ne sont pas encore reliés à une base de données.</p>
  </section>;
}
