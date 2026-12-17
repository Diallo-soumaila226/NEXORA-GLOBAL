import { useEffect, useState } from "react";
import { getCurrentRole, getCurrentUser, signOut } from "../services/auth";

export default function SecurityAccount() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadAccount() {
      try {
        const currentUser = await getCurrentUser();
        const currentRole = await getCurrentRole(currentUser?.id);
        if (active) {
          setUser(currentUser);
          setRole(currentRole);
        }
      } catch (err) {
        if (active) setError(err.message || "Chargement du compte impossible.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAccount();
    return () => { active = false; };
  }, []);

  async function handleSignOut() {
    try {
      await signOut();
      window.location.assign("/login");
    } catch (err) {
      setError(err.message || "La déconnexion a échoué.");
    }
  }

  if (loading) return <div className="security-loading">Chargement du compte…</div>;

  return (
    <main className="security-page">
      <section className="security-panel">
        <p className="security-eyebrow">NEXORA GLOBAL</p>
        <h1>Sécurité du compte</h1>
        {error && <p className="security-error" role="alert">{error}</p>}
        <dl className="security-details">
          <dt>Adresse e-mail</dt>
          <dd>{user?.email || "Non disponible"}</dd>
          <dt>Rôle attribué</dt>
          <dd>{role || "Aucun rôle attribué"}</dd>
          <dt>Identifiant</dt>
          <dd className="security-id">{user?.id || "Non disponible"}</dd>
        </dl>
        <p className="security-note">
          Les rôles sont gérés côté serveur. Cette page ne permet pas de modifier vos privilèges.
        </p>
        <button className="security-button" type="button" onClick={handleSignOut}>
          Se déconnecter
        </button>
      </section>
    </main>
  );
}
