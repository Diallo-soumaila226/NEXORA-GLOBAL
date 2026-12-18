import React, { useEffect, useState } from "react";
import { listMyAddresses, createAddress } from "./delivery-service";

const empty = { full_name: "", phone: "", country: "Burkina Faso",
  city: "", area: "", address_details: "", landmark: "" };

export default function DeliveryAddress() {
  const [form, setForm] = useState(empty);
  const [addresses, setAddresses] = useState([]);
  const [message, setMessage] = useState("");

  async function refresh() {
    setAddresses(await listMyAddresses());
  }
  useEffect(() => { refresh().catch((e) => setMessage(e.message)); }, []);

  function change(e) {
    setForm((old) => ({ ...old, [e.target.name]: e.target.value }));
  }

  async function submit(e) {
    e.preventDefault();
    setMessage("");
    try {
      await createAddress(form);
      setForm(empty);
      await refresh();
      setMessage("Adresse enregistrée.");
    } catch (err) {
      setMessage(err.message || "Enregistrement impossible.");
    }
  }

  return (
    <section className="ng-delivery-panel">
      <h2>Adresse de livraison</h2>
      <form onSubmit={submit} className="ng-delivery-form">
        {["full_name", "phone", "city", "area", "address_details", "landmark"].map((name) => (
          <label key={name}>
            {({ full_name: "Nom complet", phone: "Téléphone", city: "Ville",
              area: "Quartier / secteur", address_details: "Adresse détaillée",
              landmark: "Point de repère" })[name]}
            <input name={name} value={form[name]} onChange={change}
              required={["full_name", "phone", "city", "area"].includes(name)} />
          </label>
        ))}
        <button type="submit">Enregistrer l'adresse</button>
      </form>
      {message && <p role="status">{message}</p>}
      <ul>{addresses.map((a) => (
        <li key={a.id}>{a.full_name} — {a.city}, {a.area} — {a.phone}</li>
      ))}</ul>
    </section>
  );
}
