export function formatMoney(amount, currency = "XOF") {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);
}

// Commission commerciale de référence NEXORA : 30 % du montant produit.
// Calcul indicatif côté interface uniquement ; le serveur devra recalculer.
export function calculateCommission(productSubtotal) {
  const base = Math.max(0, Number(productSubtotal) || 0);
  return {
    platform: Math.round(base * 0.30),
    seller: base - Math.round(base * 0.30)
  };
}
