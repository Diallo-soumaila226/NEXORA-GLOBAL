import { useState } from "react";
import { validateCoupon } from "../services/promotion-service";

export default function CouponInput({ orderAmount = 0, onApplied, onError }) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function applyCoupon(event) {
    event.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setMessage("");
    try {
      const result = await validateCoupon(code, orderAmount);
      if (!result?.valid) {
        const reason = result?.message || "Ce code promo n'est pas valide.";
        setMessage(reason);
        onError?.(reason);
      } else {
        setMessage("Code promotionnel appliqué.");
        onApplied?.(result);
      }
    } catch (error) {
      const reason = error.message || "Impossible de vérifier ce code.";
      setMessage(reason);
      onError?.(reason);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="ng-coupon-form" onSubmit={applyCoupon}>
      <label htmlFor="ng-coupon-code">Code promotionnel</label>
      <div className="ng-coupon-row">
        <input id="ng-coupon-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="EX. BIENVENUE10" autoComplete="off" />
        <button type="submit" disabled={loading || !code.trim()}>{loading ? "Vérification…" : "Appliquer"}</button>
      </div>
      {message && <p className="ng-coupon-message" role="status">{message}</p>}
    </form>
  );
}
