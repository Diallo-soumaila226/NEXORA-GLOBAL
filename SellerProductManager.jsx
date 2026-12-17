import React, { useMemo, useState } from "react";
import "../commerce/nexora-commerce.css";

const emptyForm = { name: "", description: "", price: "", image_url: "", category: "" };

export default function SellerProductManager({ products = [], onSave = () => {}, onDelete = () => {} }) {
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const activeProducts = useMemo(() => products, [products]);

  function change(field, value) { setForm((current) => ({ ...current, [field]: value })); }
  function edit(product) {
    setEditingId(product.id);
    setForm({ name: product.name || "", description: product.description || "", price: String(product.price ?? ""), image_url: product.image_url || "", category: product.category || "" });
    setMessage("");
  }
  function submit(event) {
    event.preventDefault();
    const price = Number(form.price);
    if (!form.name.trim() || !Number.isFinite(price) || price <= 0) {
      setMessage("Saisissez un nom et un prix supérieur à zéro.");
      return;
    }
    onSave({ ...form, name: form.name.trim(), price, id: editingId || undefined, active: true });
    setForm(emptyForm);
    setEditingId(null);
    setMessage("Données transmises à l'application. Vérifiez qu'elles sont bien enregistrées.");
  }

  return (
    <section className="nx-commerce">
      <div className="nx-commerce__heading"><div><span className="nx-commerce__eyebrow">ESPACE VENDEUR</span><h2>Gestion des produits</h2><p>Ajoutez, modifiez ou retirez les articles de votre boutique.</p></div></div>
      <form className="nx-product-form" onSubmit={submit}>
        <h3>{editingId ? "Modifier le produit" : "Ajouter un produit"}</h3>
        <label>Nom du produit<input value={form.name} onChange={(e) => change("name", e.target.value)} required /></label>
        <label>Description<textarea value={form.description} onChange={(e) => change("description", e.target.value)} rows="3" /></label>
        <div className="nx-product-form__row">
          <label>Prix (FCFA)<input type="number" min="1" step="1" value={form.price} onChange={(e) => change("price", e.target.value)} required /></label>
          <label>Catégorie<input value={form.category} onChange={(e) => change("category", e.target.value)} /></label>
        </div>
        <label>Adresse de l'image<input type="url" value={form.image_url} onChange={(e) => change("image_url", e.target.value)} placeholder="https://…" /></label>
        <div className="nx-product-form__actions"><button type="submit">{editingId ? "Enregistrer les modifications" : "Ajouter le produit"}</button>{editingId && <button type="button" className="nx-button--secondary" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Annuler</button>}</div>
        {message && <p className="nx-commerce__notice" role="status">{message}</p>}
      </form>
      <div className="nx-commerce__list">
        <h3>Mes produits ({activeProducts.length})</h3>
        {activeProducts.length === 0 ? <p className="nx-commerce__empty">Aucun produit pour le moment.</p> : activeProducts.map((product) => (
          <article className="nx-manage-row" key={product.id}>
            <div><strong>{product.name}</strong><small>{Number(product.price || 0).toLocaleString("fr-FR")} FCFA · {product.category || "Sans catégorie"}</small></div>
            <div className="nx-manage-row__actions"><button type="button" className="nx-button--secondary" onClick={() => edit(product)}>Modifier</button><button type="button" className="nx-button--danger" onClick={() => { if (window.confirm("Retirer ce produit ?")) onDelete(product.id); }}>Retirer</button></div>
          </article>
        ))}
      </div>
    </section>
  );
}
