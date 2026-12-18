import React, { useMemo } from "react";
import AnalyticsDashboard from "./AnalyticsDashboard.jsx";
import { buildAnalytics } from "./analytics-service.js";

/**
 * Le parent doit transmettre uniquement les données du vendeur connecté.
 * Ne jamais transmettre ici les commandes ou transactions d'autres vendeurs.
 */
export default function SellerAnalytics({ data, loading = false, currency = "FCFA" }) {
  const safeData = useMemo(() => data || {}, [data]);
  return (
    <AnalyticsDashboard
      data={safeData}
      loading={loading}
      currency={currency}
      title="Performance de votre boutique"
    />
  );
}
