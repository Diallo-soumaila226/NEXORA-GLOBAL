import React from "react";
import "../operations/nexora-operations.css";

const steps = [
  ["pending", "Commande reçue"],
  ["confirmed", "Commande confirmée"],
  ["preparing", "Préparation"],
  ["shipped", "Expédiée / en livraison"],
  ["delivered", "Livrée"],
];

export default function OrderTimeline({ status = "pending", updatedAt, note }) {
  const current = Math.max(0, steps.findIndex(([key]) => key === status));
  const isCancelled = status === "cancelled";
  return (
    <section className="nx-ops-timeline" aria-label="Progression de la commande">
      <div className="nx-ops-timeline__top">
        <strong>{isCancelled ? "Commande annulée" : steps[current]?.[1] || "Statut inconnu"}</strong>
        {updatedAt && <small>Mis à jour : {updatedAt}</small>}
      </div>
      {isCancelled ? <p className="nx-ops-muted">Cette commande a été annulée. Contactez le vendeur si vous avez besoin d'aide.</p> :
        <ol className="nx-ops-steps">
          {steps.map(([key, label], index) => (
            <li key={key} className={index < current ? "is-complete" : index === current ? "is-current" : ""}>
              <span className="nx-ops-steps__dot">{index < current ? "✓" : index + 1}</span><span>{label}</span>
            </li>
          ))}
        </ol>}
      {note && <p className="nx-ops-note">{note}</p>}
    </section>
  );
}
