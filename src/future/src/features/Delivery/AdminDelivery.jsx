import React, { useEffect, useState } from "react";
import { listAllDeliveries } from "./delivery-service";
import DeliveryStatus from "./DeliveryStatus";

export default function AdminDelivery() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    listAllDeliveries()
      .then(setItems)
      .catch((e) => setError(e.message || "Accès ou chargement refusé."));
  }, []);

  return (
    <section className="ng-delivery-panel">
      <h2>Supervision des livraisons</h2>
      <p>{items.length} livraison(s) visibles selon les droits du compte connecté.</p>
      {error && <p role="alert">{error}</p>}
      {items.map((item) => (
        <article className="ng-delivery-row" key={item.id}>
          <strong>{item.tracking_number}</strong>
          <DeliveryStatus status={item.status} />
          <span>Commande : {item.order_id}</span>
        </article>
      ))}
    </section>
  );
}
