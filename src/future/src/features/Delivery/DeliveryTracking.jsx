import React, { useEffect, useState } from "react";
import { getDeliveryByTrackingNumber, getDeliveryEvents } from "./delivery-service";

export default function DeliveryTracking({ trackingNumber }) {
  const [delivery, setDelivery] = useState(null);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setError("");
        const result = await getDeliveryByTrackingNumber(trackingNumber);
        if (!active) return;
        setDelivery(result);
        setEvents(await getDeliveryEvents(result.id));
      } catch (err) {
        if (active) setError(err.message || "Suivi indisponible.");
      }
    }
    if (trackingNumber) load();
    return () => { active = false; };
  }, [trackingNumber]);

  if (!trackingNumber) return <p>Numéro de suivi manquant.</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!delivery) return <p>Chargement du suivi…</p>;

  return (
    <section className="ng-delivery-panel">
      <h2>Suivi de livraison</h2>
      <p><strong>Référence :</strong> {delivery.tracking_number}</p>
      <p><strong>Statut :</strong> {delivery.status}</p>
      <ol className="ng-delivery-timeline">
        {events.map((event) => (
          <li key={event.id}>
            <strong>{event.status}</strong>
            {event.description && <p>{event.description}</p>}
            {event.location && <small>{event.location} · </small>}
            <small>{new Date(event.created_at).toLocaleString("fr-FR")}</small>
          </li>
        ))}
      </ol>
    </section>
  );
}
