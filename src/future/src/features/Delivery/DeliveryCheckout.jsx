import React from "react";

/** Delivery option selector. Parent owns selectedMethod and fee. */
export default function DeliveryCheckout({
  zones = [],
  selectedZoneId = "",
  onZoneChange = () => {},
  method = "standard",
  onMethodChange = () => {},
}) {
  const zone = zones.find((item) => item.id === selectedZoneId);
  const methods = [
    { value: "standard", label: "Standard" },
    { value: "express", label: "Express" },
    { value: "pickup", label: "Retrait" },
  ];

  return (
    <section className="ng-delivery-panel">
      <h2>Mode de livraison</h2>
      <label>
        Zone de livraison
        <select value={selectedZoneId} onChange={(e) => onZoneChange(e.target.value)}>
          <option value="">Choisir une zone</option>
          {zones.filter((z) => z.is_active).map((z) => (
            <option key={z.id} value={z.id}>
              {z.city}{z.area ? ` — ${z.area}` : ""}
            </option>
          ))}
        </select>
      </label>
      <div className="ng-delivery-methods">
        {methods.map((item) => (
          <label key={item.value}>
            <input
              type="radio"
              name="delivery-method"
              value={item.value}
              checked={method === item.value}
              onChange={() => onMethodChange(item.value)}
            />
            {item.label}
          </label>
        ))}
      </div>
      {zone && (
        <p>Frais indicatifs : {Number(zone.delivery_fee).toLocaleString("fr-FR")} FCFA</p>
      )}
      <small>Les frais définitifs doivent être confirmés par le serveur avant paiement.</small>
    </section>
  );
}
