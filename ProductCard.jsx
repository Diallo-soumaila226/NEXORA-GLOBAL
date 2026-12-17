import { Link } from "react-router-dom";
import { formatMoney } from "../services/money.js";

export default function ProductCard({ product }) {
  return (
    <article className="product-card">
      <img src={product.image} alt={product.name} loading="lazy" />
      <div className="product-card-body">
        <span className="product-category">{product.category}</span>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <div className="product-card-bottom"><strong>{formatMoney(product.price, product.currency)}</strong><span>{product.seller}</span></div>
      </div>
    </article>
  );
}
