import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { json, verifyHmac } from "../_shared/http.ts";

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const raw = await req.text();
  const signature = req.headers.get("x-payment-signature") || "";
  const secret = Deno.env.get("PAYMENT_WEBHOOK_SECRET") || "";
  if (!secret || !signature || !(await verifyHmac(raw, signature, secret))) {
    return json({ error: "Signature invalide" }, 401);
  }

  let event: any;
  try { event = JSON.parse(raw); } catch { return json({ error: "JSON invalide" }, 400); }
  const eventId = String(event.event_id || "");
  const reference = String(event.reference || "");
  const eventStatus = String(event.status || "").toLowerCase();
  if (!eventId || !reference || !["paid", "failed", "cancelled", "pending"].includes(eventStatus)) {
    return json({ error: "Événement incomplet" }, 400);
  }

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: seen } = await admin.from("ng_payment_events").select("event_id").eq("event_id", eventId).maybeSingle();
  if (seen) return json({ received: true, duplicate: true });

  const { data: intent, error: lookupError } = await admin.from("ng_payment_intents")
    .select("id,amount_xof,status,provider_reference").eq("id", reference).maybeSingle();
  if (lookupError || !intent) return json({ error: "Transaction inconnue" }, 404);
  if (intent.status === "paid") return json({ received: true, alreadyPaid: true });

  // Le prestataire doit fournir le montant et la devise dans son webhook.
  if (eventStatus === "paid" &&
      (Number(event.amount) !== intent.amount_xof || String(event.currency).toUpperCase() !== "XOF")) {
    return json({ error: "Montant/devise du webhook incohérents" }, 409);
  }
  const { error: rpcError } = await admin.rpc("ng_apply_payment_event", {
    p_event_id: eventId, p_payment_intent_id: intent.id,
    p_provider_reference: String(event.provider_reference || event.reference),
    p_event_status: eventStatus, p_payload: event,
  });
  if (rpcError) return json({ error: rpcError.message }, 500);
  return json({ received: true });
});
