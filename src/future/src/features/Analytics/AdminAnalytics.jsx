import React, { useCallback, useEffect, useState } from "react";
import AnalyticsDashboard from "./AnalyticsDashboard.jsx";
import { loadAnalytics } from "./analytics-service.js";

/**
 * Utilisation :
 * <AdminAnalytics supabase={supabase} />
 * Passe tables={{ orders: "nom_table_commandes", ... }} si le schéma diffère.
 */
export default function AdminAnalytics({
  supabase,
  tables,
  currency = "FCFA",
  canView = false,
}) {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!canView) {
      setLoading(false);
      return;
    }
    if (!supabase) {
      setError("Le client Supabase n'a pas été fourni.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await loadAnalytics({ supabase, tables });
      setData(result);
    } catch (err) {
      setError(err?.message || "Impossible de charger les statistiques.");
    } finally {
      setLoading(false);
    }
  }, [supabase, tables, canView]);

  useEffect(() => { refresh(); }, [refresh]);

  if (!canView) {
    return <section className="ng-analytics-access">Accès réservé à l'administration.</section>;
  }

  return (
    <div>
      <div className="ng-analytics-actions">
        <button type="button" onClick={refresh} disabled={loading}>
          {loading ? "Actualisation…" : "Actualiser les données"}
        </button>
      </div>
      {error && <p className="ng-analytics-error" role="alert">{error}</p>}
      <AnalyticsDashboard data={data} loading={loading} currency={currency} title="Supervision administrateur" />
    </div>
  );
}
