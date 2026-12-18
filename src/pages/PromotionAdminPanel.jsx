import { useState } from "react";
import { savePromotion } from "../services/promotion-service";

function toLocalInput(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}
function fromLocalInput(value) {
  return value ? new Date(value).toISOString() : "";
}

const initial = { code: "", description: "", discount_type: "percent", discount_value: 10,
  minimum_amount: 0, max_uses: "", starts_at: "", ends_at: "", is_active: true };

export default function PromotionAdminPanel({ onSaved }) {
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const update = (key, value) => setForm((old) => ({ ...old, [key]: value }));

  async function submit(event) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      await savePromotion(form);
      setMessage("Promotion enregistrée.");
      setForm(initial);
      onSaved?.();
    } catch (error) { setMessage(error.message || "Enregistrement impossible."); }
    finally { setBusy(false); }
  }

  return (
    <form className="ng-promo-form" onSubmit={submit}>
      <h2>Créer une promotion</h2>
      <label>Code promo<input required maxLength={40} value={form.code} onChange={(e) => update("code", e.target.value.toUpperCase())} placeholder="BIENVENUE10" /></label>
      <label>Description<input value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Offre de bienvenue" /></label>
      <div className="ng-form-grid">
        <label>Type de réduction<select value={form.discount_type} onChange={(e) => update("discount_type", e.target.value)}><option value="percent">Pourcentage</option><option value="fixed">Montant fixe (FCFA)</option></select></label>
        <label>Valeur<input required type="number" min="1" step="0.01" value={form.discount_value} onChange={(e) => update("discount_value", e.target.value)} /></label>
        <label>Minimum de commande (FCFA)<input type="number" min="0" value={form.minimum_amount} onChange={(e) => update("minimum_amount", e.target.value)} /></label>
        <label>Nombre maximum d'utilisations<input type="number" min="1" value={form.max_uses} onChange={(e) => update("max_uses", e.target.value)} placeholder="Illimité" /></label>
        <label>Début<input type="datetime-local" value={toLocalInput(form.starts_at)} onChange={(e) => update("starts_at", fromLocalInput(e.target.value))} /></label>
        <label>Fin<input type="datetime-local" value={toLocalInput(form.ends_at)} onChange={(e) => update("ends_at", fromLocalInput(e.target.value))} /></label>
      </div>
      <label className="ng-check"><input type="checkbox" checked={form.is_active} onChange={(e) => update("is_active", e.target.checked)} /> Promotion active</label>
      <button disabled={busy}>{busy ? "Enregistrement…" : "Créer la promotion"}</button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
