import { Link } from "react-router-dom";

export default function AccessDenied({
  message = "Vous n'avez pas les autorisations nécessaires pour accéder à cette page."
}) {
  return (
    <main className="security-page">
      <section className="security-panel" aria-labelledby="denied-title">
        <p className="security-eyebrow">NEXORA GLOBAL</p>
        <h1 id="denied-title">Accès refusé</h1>
        <p>{message}</p>
        <Link className="security-link" to="/">Retour à l'accueil</Link>
      </section>
    </main>
  );
}
