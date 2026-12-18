import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const CHANNELS = [
  ["orders", "Commandes et livraisons"],
  ["sales", "Ventes et activité vendeur"],
  ["payments", "Paiements, commissions et retraits"],
  ["products", "Validation ou refus des produits"],
  ["system", "Sécurité et annonces importantes"],
];

export default function NotificationSettings() {
  const [settings, setSettings] = useState(Object.fromEntries(CHANNELS.map(([k]) => [k, true])));
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let alive = true;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { if (alive) setStatus("unauthenticated"); return; }
      const { data, error } = await supabase.from("ng_notification_preferences")
        .select("preferences").eq("user_id", user.id).maybeSingle();
      if (!alive) return;
      if (error) { setStatus(error.message); return; }
      if (data?.preferences) setSettings((s) => ({ ...s, ...data.preferences }));
      setStatus("ready");
    })();
    return () => { alive = false; };
  }, []);

  async function save() {
    setStatus("saving");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setStatus("unauthenticated"); return; }
    const { error } = await supabase.from("ng_notification_preferences")
      .upsert({ user_id: user.id, preferences: settings, updated_at: new Date().toISOString() });
    setStatus(error ? error.message : "saved");
  }

  return (
    <main className="ng-notification-page">
      <div className="ng-notification-page-heading"><div><p className="ng-eyebrow">NEXORA GLOBAL</p>
        <h1>Préférences de notification</h1><p>Choisissez les alertes que vous souhaitez recevoir dans votre espace.</p></div></div>
      <section className="ng-notification-settings">
        {CHANNELS.map(([key, label]) => <label key={key}>
          <span>{label}</span><input type="checkbox" checked={!!settings[key]}
            onChange={(e) => setSettings((s) => ({ ...s, [key]: e.target.checked }))} />
        </label>)}
        <button type="button" onClick={save} disabled={status === "loading" || status === "saving"}>Enregistrer</button>
        {status === "saved" && <p>Préférences enregistrées.</p>}
        {status !== "ready" && status !== "saved" && status !== "loading" && status !== "saving" &&
          <p className="ng-notification-error">{status === "unauthenticated" ? "Connectez-vous pour gérer vos préférences." : status}</p>}
      </section>
    </main>
  );
}
