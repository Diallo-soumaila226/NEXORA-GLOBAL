import test from "node:test";
import assert from "node:assert/strict";
import { validatePaymentInput, splitAmount } from "../src/services/payment-validation.js";

test("valide un paiement Mobile Money", () => {
  const result = validatePaymentInput({
    orderId: "order-1", sellerId: "seller-1", amountXof: 10000,
    provider: "mobile_money", phone: "+22670123456",
  });
  assert.equal(result.valid, true);
});

test("rejette un montant invalide", () => {
  const result = validatePaymentInput({
    orderId: "order-1", sellerId: "seller-1", amountXof: 10.5,
    provider: "card",
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.amountXof);
});

test("répartit 10 000 XOF en 30/70", () => {
  assert.deepEqual(splitAmount(10000), { commissionXof: 3000, sellerNetXof: 7000 });
});

test("refuse un taux de commission hors limites", () => {
  assert.throws(() => splitAmount(1000, 1.2));
});
