import React, { useMemo } from "react";
import { buildAnalytics } from "./analytics-service.js";
import "./analytics.css";

const money = (value, currency = "FCFA") =>
  `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(value || 0)} ${currency}`;

function Metric({ label, value, detail }) {
  return (
    <article className="ng-analytics-metric">
      <span>{label}</span>
      <strong>{value}</strong>
      {detail ? <small>{detail}</small> : null}
    </article>
  );
}

export default function AnalyticsDashboard({
  data = {},
  loading = false,
  currency = "FCFA",
  title = "Vue d'ensemble",
}) {
  const report = useMemo(() => buildAnalytics(data), [data]);
  const { totals } = report;

  if (loading) {
    return <section className="ng-analytics" aria-live="polite">Chargement des statistiques…</section>;
  }

  return (
    <section className="ng-analytics">
      <header className="ng-analytics-header">
        <div>
          <p className="ng-analytics-eyebrow">NEXORA GLOBAL · SUPERVISION</p>
          <h2>{title}</h2>
          <p>Indicateurs calculés à partir des données disponibles.</p>
        </div>
      </header>

      <div className="ng-analytics-grid">
        <Metric label="Chiffre d'affaires livré / payé" value={money(totals.revenue, currency)} />
        <Metric label="Commandes" value={totals.orders} detail={`${totals.completedOrders} terminées`} />
        <Metric label="En attente / traitement" value={totals.pendingOrders} />
        <Metric label="Annulées / échouées" value={totals.cancelledOrders} />
        <Metric label="Produits" value={totals.products} />
        <Metric label="Comptes vendeurs" value={totals.sellers} />
        <Metric label="Transactions réussies" value={money(totals.transactionTotal, currency)} />
      </div>

      <section className="ng-analytics-section">
        <h3>Évolution quotidienne du chiffre d'affaires</h3>
        {report.dailyRevenue.length ? (
          <div className="ng-analytics-table-wrap">
            <table className="ng-analytics-table">
              <thead><tr><th>Date</th><th>Montant</th></tr></thead>
              <tbody>
                {report.dailyRevenue.map((item) => (
                  <tr key={item.date}>
                    <td>{new Date(`${item.date}T00:00:00`).toLocaleDateString("fr-FR")}</td>
                    <td>{money(item.total, currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="ng-analytics-empty">Aucune commande terminée avec date et montant exploitables sur la période.</p>
        )}
      </section>

      {report.errors.length > 0 && (
        <aside className="ng-analytics-warning" role="status">
          <strong>Données partiellement indisponibles</strong>
          <ul>{report.errors.map((error) => <li key={error}>{error}</li>)}</ul>
          <p>Vérifie les noms de tables et les droits RLS dans Supabase.</p>
        </aside>
      )}
    </section>
  );
}
