import { useState } from "react";
import { createPaymentIntent } from "../services/payment";
import PaymentStatus from "./PaymentStatus";

export default function PaymentCheckout({ orderId, sellerId, amountXof, productName, onCreated }) {
  const [provider, setProvider] = useState("mobile_money");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [payment, setPayment] = useState(null);

  const money = new Intl.NumberFormat("fr-FR").format(amountXof || 0);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await createPaymentIntent({
        orderId, sellerId, amountXof, productName, provider, phone,
      });
      setPayment(result);
      onCreated?.(result);
      if (result.checkoutUrl) window.location.assign(result.checkoutUrl);
    } catch (err) {
      setError(err.fields ? Object.values(err.fields).join(" ") : (err.message || "Impossible d'initialiser le paiement."));
    } finally {
      setBusy(false);
    }
  }

  if (payment) {
    return <PaymentStatus paymentIntentId={payment.paymentIntentId} initialStatus={payment.status || "pending"} />;
  }

  return (
    <form className="ng-payment" onSubmit={submit}>
      <div className="ng-payment__heading">
        <span className="ng-payment__eyebrow">PAIEMENT SÉCURISÉ</span>
        <h2>Finaliser la commande</h2>
        <p>{productName || "Votre commande"}</p>
      </div>
      <div className="ng-payment__amount">{money} FCFA</div>
      <label>
        Moyen de paiement
        <select value={provider} onChange={(e) => setProvider(e.target.value)}>
          <option value="mobile_money">Mobile Money</option>
          <option value="card">Carte bancaire (si activée chez le prestataire)</option>
        </select>
      </label>
      {provider === "mobile_money" && (
        <label>
          Numéro Mobile Money au format international
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+226XXXXXXXX" inputMode="tel" required />
        </label>
      )}
      {error && <p className="ng-payment__error" role="alert">{error}</p>}
      <button type="submit" disabled={busy || !orderId || !sellerId || !Number.isSafeInteger(amountXof) || amountXof < 1}>
        {busy ? "Initialisation…" : "Continuer vers le paiement"}
      </button>
      <small>La commande sera confirmée uniquement après notification vérifiée du prestataire.</small>
    </form>
  );
}
