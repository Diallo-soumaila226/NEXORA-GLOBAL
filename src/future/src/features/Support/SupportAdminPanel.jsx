import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import "./support.css";

/**
 * Panneau réservé à l'administration.
 * Protéger cette route avec le contrôle de rôle déjà utilisé par NEXORA GLOBAL.
 * Les policies RLS administrateur doivent être ajoutées selon le schéma de rôles du projet.
 */
export default function SupportAdminPanel() {
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    const { data, error: queryError } = await supabase
      .from("support_tickets")
      .select("*")
      .order("created_at", { ascending: false });
    if (queryError) setError(queryError.message);
    else { setTickets(data || []); setError(""); }
    setLoading(false);
  }

  useEffect(() => { refresh(); }, []);

  async function updateStatus(id, status) {
    const { error: updateError } = await supabase
      .from("support_tickets")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (updateError) setError(updateError.message);
    else refresh();
  }

  return <section className="nx-support">
    <header className="nx-support__header"><p className="nx-support__eyebrow">ADMINISTRATION</p><h2>Gestion du support</h2></header>
    {error && <p className="nx-support__error" role="alert">{error}</p>}
    {loading ? <p>Chargement…</p> : tickets.map(ticket =>
      <article className="nx-support__ticket nx-support__admin-ticket" key={ticket.id}>
        <div><strong>{ticket.subject}</strong><small>{ticket.category} · {new Date(ticket.created_at).toLocaleString("fr-FR")}</small><small>Utilisateur : {ticket.user_id}</small></div>
        <select value={ticket.status} onChange={e => updateStatus(ticket.id, e.target.value)}>
          <option value="open">Ouverte</option><option value="in_progress">En cours</option><option value="closed">Fermée</option>
        </select>
      </article>
    )}
  </section>;
}
