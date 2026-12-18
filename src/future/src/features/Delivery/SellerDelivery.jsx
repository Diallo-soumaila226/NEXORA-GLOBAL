import React, { useEffect, useState } from "react";
import { listSellerDeliveries } from "./delivery-service";
import DeliveryStatus from "./DeliveryStatus";

export default function SellerDelivery({ sellerId }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sellerId) return;
    listSellerDeliveries(sellerId)
      .then(setItems)
      .catch((e) => setError(e.message || "Chargement impossible."));
  }, [sellerId]);

  return (
    <section className="ng-delivery-panel">
      <h2>Expéditions vendeur</h2>
      {error && <p role="alert">{error}</p>}
      {items.length === 0 && !error && <p>Aucune livraison à afficher.</p>}
      {items.map((item) => (
        <article className="ng-delivery-row" key={item.id}>
          <strong>{item.tracking_number}</strong>
          <DeliveryStatus status={item.status} />
          <span>{item.recipient_name || "Destinataire non renseigné"}</span>
        </article>
      ))}
    </section>
  );
}
