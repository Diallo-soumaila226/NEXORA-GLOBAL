export function validatePaymentInput({ orderId, sellerId, amountXof, provider, phone }) {
  const errors = {};
  if (!orderId || typeof orderId !== "string") errors.orderId = "Commande invalide.";
  if (!sellerId || typeof sellerId !== "string") errors.sellerId = "Vendeur invalide.";
  if (!Number.isSafeInteger(amountXof) || amountXof < 1) errors.amountXof = "Montant XOF invalide.";
  if (!["mobile_money", "card"].includes(provider)) errors.provider = "Moyen de paiement non pris en charge.";
  if (provider === "mobile_money" && !/^\+[1-9]\d{7,14}$/.test(phone || "")) {
    errors.phone = "Saisis un numéro au format international, par exemple +226XXXXXXXX.";
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function splitAmount(amountXof, commissionRate = 0.30) {
  if (!Number.isSafeInteger(amountXof) || amountXof < 1) throw new Error("Montant invalide");
  if (typeof commissionRate !== "number" || commissionRate < 0 || commissionRate > 1) {
    throw new Error("Taux de commission invalide");
  }
  const commissionXof = Math.round(amountXof * commissionRate);
  return { commissionXof, sellerNetXof: amountXof - commissionXof };
}
