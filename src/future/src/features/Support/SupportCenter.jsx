import { useEffect, useState } from "react";
import { createSupportTicket, listMySupportTickets } from "./support-service";
import "./support.css";

export default function SupportCenter() {
  const [tickets, setTickets] = useState([]);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("general");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function refresh() {
    setLoading(true);
    try { setTickets(await listMySupportTickets()); setError(""); }
    catch (e) { setError(e.message || "Impossible de charger vos demandes."); }
    finally { setLoading(false); }
  }

  useEffect(() => { refresh(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true); setError(""); setNotice("");
    try {
      await createSupportTicket({ subject, category, message });
      setSubject(""); setMessage(""); setNotice("Votre demande a été envoyée.");
      await refresh();
    } catch (e) { setError(e.message || "Envoi impossible."); }
    finally { setSending(false); }
  }

  return (
    <section className="nx-support">
      <header className="nx-support__header">
        <p className="nx-support__eyebrow">NEXORA GLOBAL</p>
        <h2>Centre d'assistance</h2>
        <p>Envoyez une demande et suivez son traitement depuis votre compte.</p>
      </header>
      <form className="nx-support__form" onSubmit={handleSubmit}>
        <label>Sujet<input value={subject} onChange={e => setSubject(e.target.value)} maxLength={140} required /></label>
        <label>Catégorie
          <select value={category} onChange={e => setCategory(e.target.value)}>
            <option value="general">Question générale</option>
            <option value="order">Commande</option>
            <option value="payment">Paiement</option>
            <option value="seller">Espace vendeur</option>
            <option value="withdrawal">Retrait</option>
            <option value="technical">Problème technique</option>
          </select>
        </label>
        <label>Votre message<textarea value={message} onChange={e => setMessage(e.target.value)} rows={5} maxLength={5000} required /></label>
        {error && <p className="nx-support__error" role="alert">{error}</p>}
        {notice && <p className="nx-support__success" role="status">{notice}</p>}
        <button disabled={sending}>{sending ? "Envoi…" : "Envoyer la demande"}</button>
      </form>
      <div className="nx-support__list">
        <h3>Mes demandes</h3>
        {loading ? <p>Chargement…</p> : tickets.length === 0 ? <p>Aucune demande pour le moment.</p> :
          tickets.map(ticket => <article className="nx-support__ticket" key={ticket.id}>
            <div><strong>{ticket.subject}</strong><small>{new Date(ticket.created_at).toLocaleString("fr-FR")}</small></div>
            <span className={`nx-support__status nx-support__status--${ticket.status}`}>{ticket.status === "closed" ? "Fermée" : ticket.status === "in_progress" ? "En cours" : "Ouverte"}</span>
          </article>)}
      </div>
    </section>
  );
}
