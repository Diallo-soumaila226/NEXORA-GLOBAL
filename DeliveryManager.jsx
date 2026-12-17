import React, { useState } from "react";
import "../operations/nexora-operations.css";

const deliveryStates = [
  ["not_started", "Pas encore expédiée"],
  ["assigned", "Livreur / vendeur désigné"],
  ["in_transit", "En cours de livraison"],
  ["delivered", "Livrée au client"],
  ["failed", "Livraison non aboutie"],
];

export default function DeliveryManager({ deliveries = [], onUpdate = () => {} }) {
  const [busyId, setBusyId] = useState(null);
  async function update(delivery, status) {
    setBusyId(delivery.id);
    try { await onUpdate({ ...delivery, status }); }
    finally { setBusyId(null); }
  }
  return (
    <section className="nx-ops">
      <header className="nx-ops-heading"><div><span className="nx-ops-eyebrow">ESPACE VENDEUR</span><h2>Gestion des livraisons</h2><p>Enregistrez les étapes de livraison effectuées par le vendeur.</p></div></header>
      {deliveries.length === 0 ? <p className="nx-ops-empty">Aucune livraison à afficher.</p> :
        <div className="nx-ops-table-wrap"><table className="nx-ops-table"><thead><tr><th>Commande</th><th>Destinataire</th><th>Contact</th><th>État de livraison</th><th>Mettre à jour</th></tr></thead><tbody>
          {deliveries.map((item) => <tr key={item.id}><td>{item.order_reference || item.order_id}</td><td>{item.recipient_name || "—"}<small>{item.address || "Adresse non renseignée"}</small></td><td>{item.phone || "—"}</td><td>{deliveryStates.find(([key]) => key === item.status)?.[1] || item.status || "En attente"}</td><td><select aria-label={`État livraison ${item.order_reference || item.order_id}`} value={item.status || "not_started"} disabled={busyId === item.id} onChange={(e) => update(item, e.target.value)}>{deliveryStates.map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select></td></tr>)}
        </tbody></table></div>}
      <p className="nx-ops-footnote">Les changements sont transmis à la fonction <code>onUpdate</code>. Ils ne sont persistés que si cette fonction est reliée au backend.</p>
    </section>
  );
}
