import { useEffect, useState } from "react";
import { listPublicPromotions } from "../services/promotion-service";

export default function PromotionBanner() {
  const [promotion, setPromotion] = useState(null);

  useEffect(() => {
    let active = true;
    listPublicPromotions()
      .then((items) => { if (active) setPromotion(items[0] ?? null); })
      .catch(() => { if (active) setPromotion(null); });
    return () => { active = false; };
  }, []);

  if (!promotion) return null;
  const discount = promotion.discount_type === "percent"
    ? `${promotion.discount_value}% de réduction`
    : `${Number(promotion.discount_value).toLocaleString("fr-FR")} FCFA de réduction`;

  return (
    <aside className="ng-promotion-banner" aria-label="Offre promotionnelle">
      <strong>{discount}</strong>
      {promotion.description && <span>{promotion.description}</span>}
      <span>Code : <b>{promotion.code}</b></span>
    </aside>
  );
}
