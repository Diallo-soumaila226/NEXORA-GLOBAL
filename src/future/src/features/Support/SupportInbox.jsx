import { useEffect, useState } from "react";
import { listTicketMessages, sendSupportMessage } from "./support-service";
import "./support.css";

/**
 * Vue de conversation d'une demande.
 * ticketId doit provenir d'une demande déjà visible pour l'utilisateur connecté.
 */
export default function SupportInbox({ ticketId }) {
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    if (!ticketId) return;
    setLoading(true);
    try { setMessages(await listTicketMessages(ticketId)); setError(""); }
    catch (e) { setError(e.message || "Chargement impossible."); }
    finally { setLoading(false); }
  }

  useEffect(() => { refresh(); }, [ticketId]);

  async function submit(e) {
    e.preventDefault();
    try {
      await sendSupportMessage(ticketId, body);
      setBody("");
      await refresh();
    } catch (e) { setError(e.message || "Envoi impossible."); }
  }

  if (!ticketId) return <p className="nx-support__muted">Sélectionnez une demande.</p>;
  return <section className="nx-support nx-support__conversation">
    <h3>Conversation</h3>
    {error && <p className="nx-support__error" role="alert">{error}</p>}
    {loading ? <p>Chargement…</p> : messages.map(item =>
      <article className="nx-support__message" key={item.id}>
        <p>{item.body}</p><small>{new Date(item.created_at).toLocaleString("fr-FR")}</small>
      </article>
    )}
    <form onSubmit={submit} className="nx-support__reply">
      <textarea value={body} onChange={e => setBody(e.target.value)} rows={3} maxLength={5000} placeholder="Écrire une réponse…" required />
      <button>Envoyer</button>
    </form>
  </section>;
}
