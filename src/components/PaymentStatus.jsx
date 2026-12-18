import { useEffect, useState } from "react";
import { getPaymentIntent } from "../services/payment";

const labels = {
  pending: "Paiement en attente",
  processing: "Paiement en cours",
  paid: "Paiement confirmé",
  failed: "Paiement échoué",
  cancelled: "Paiement annulé",
  expired: "Paiement expiré",
};

export default function PaymentStatus({ paymentIntentId, initialStatus = "pending" }) {
  const [status, setStatus] = useState(initialStatus);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!paymentIntentId || ["paid", "failed", "cancelled", "expired"].includes(status)) return undefined;
    let active = true;
    let timer;
    const refresh = async () => {
      try {
        const intent = await getPaymentIntent(paymentIntentId);
        if (active) {
          setStatus(intent.status);
          setError("");
        }
      } catch {
        if (active) setError("Le statut ne peut pas être actualisé pour le moment.");
      }
      if (active && !["paid", "failed", "cancelled", "expired"].includes(status)) {
        timer = setTimeout(refresh, 5000);
      }
    };
    timer = setTimeout(refresh, 1500);
    return () => { active = false; clearTimeout(timer); };
  }, [paymentIntentId, status]);

  const terminal = ["paid", "failed", "cancelled", "expired"].includes(status);
  return (
    <section className={`ng-payment-status is-${status}`} aria-live="polite">
      <span className="ng-payment__eyebrow">SUIVI DE TRANSACTION</span>
      <h3>{labels[status] || "Vérification du paiement"}</h3>
      <p>{status === "paid"
        ? "Le prestataire a confirmé la réception du paiement."
        : terminal ? "Consulte l'historique ou contacte l'assistance si nécessaire."
        : "Ne relance pas un deuxième paiement. Cette page vérifie automatiquement la confirmation."}</p>
      {error && <small>{error}</small>}
      {!terminal && <small>Actualisation automatique toutes les quelques secondes.</small>}
    </section>
  );
}
