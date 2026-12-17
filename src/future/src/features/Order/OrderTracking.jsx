import React, { useMemo, useState } from "react";
import OrderTimeline from "./OrderTimeline";
import "../operations/nexora-operations.css";

export default function OrderTracking({ orders = [] }) {
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => orders.filter((order) =>
    `${order.reference || ""} ${order.customer_name || ""} ${order.status || ""}`
      .toLowerCase().includes(search.toLowerCase())
  ), [orders, search]);

  return (
    <section className="nx-ops">
      <header className="nx-ops-heading"><div><span className="nx-ops-eyebrow">NEXORA GLOBAL</span><h2>Suivi des commandes</h2><p>Consultez l'évolution de vos commandes.</p></div></header>
      <label className="nx-ops-search"><span className="nx-ops-sr-only">Rechercher une commande</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Référence ou nom du client…" /></label>
      {filtered.length === 0 ? <p className="nx-ops-empty">Aucune commande trouvée.</p> :
        <div className="nx-ops-order-list">{filtered.map((order) => (
          <article className="nx-ops-order" key={order.id || order.reference}>
            <div className="nx-ops-order__header"><div><strong>{order.reference || `Commande ${order.id}`}</strong><small>{order.customer_name || "Client"} · {order.created_at || ""}</small></div><span className={`nx-ops-status status-${order.status || "pending"}`}>{order.status_label || order.status || "En attente"}</span></div>
            <OrderTimeline status={order.status} updatedAt={order.updated_at} note={order.delivery_note} />
          </article>
        ))}</div>}
    </section>
  );
}
