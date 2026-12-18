import React from "react";

const labels = {
  pending: "En attente", confirmed: "Confirmée", preparing: "En préparation",
  ready_for_pickup: "Prête à être récupérée", picked_up: "Récupérée",
  in_transit: "En transit", out_for_delivery: "En cours de livraison",
  delivered: "Livrée", failed: "Échec de livraison",
  cancelled: "Annulée", returned: "Retournée",
};

export default function DeliveryStatus({ status = "pending" }) {
  return (
    <span className={`ng-delivery-status ng-status-${status}`}>
      {labels[status] || status}
    </span>
  );
}
