import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { json } from "../_shared/http.ts";

const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, apikey, content-type", "access-control-allow-methods": "POST, OPTIONS" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const providerBase = Deno.env.get("PAYMENT_PROVIDER_BASE_URL");
  const providerKey = Deno.env.get("PAYMENT_PROVIDER_API_KEY");
  const returnUrl = Deno.env.get("PAYMENT_RETURN_URL") || "";

  const authHeader = req.headers.get("Authorization") || "";
  if (!authHeader.startsWith("Bearer ")) return json({ error: "Authentification requise" }, 401);
  const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } } });
  const { data: userData, error: authError } = await userClient.auth.getUser();
  if (authError || !userData.user) return json({ error: "Session invalide" }, 401);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "JSON invalide" }, 400); }
  const { orderId, sellerId, amountXof, provider, phone, productName } = body || {};
  if (!orderId || !sellerId || !Number.isSafeInteger(amountXof) || amountXof < 1 ||
      !["mobile_money", "card"].includes(provider)) return json({ error: "Paramètres invalides" }, 400);
  if (provider === "mobile_money" && !/^\+[1-9]\d{7,14}$/.test(phone || "")) return json({ error: "Numéro international invalide" }, 400);
  if (!providerBase || !providerKey) return json({ error: "Prestataire non configuré. Aucun paiement n'a été lancé." }, 503);

  const admin = createClient(url, serviceKey);
  // NOTE D'INTÉGRATION : remplacer ce contrôle par la lecture de la commande canonique
  // dans la table de commandes du projet. Ne jamais accepter montant/vendeur du navigateur
  // sans comparer aux données enregistrées côté serveur.
  const { data: intent, error: insertError } = await userClient.rpc("ng_create_payment_intent", {
    p_buyer_id: userData.user.id, p_order_id: orderId, p_seller_id: sellerId,
    p_amount_xof: amountXof, p_provider: provider, p_phone_e164: phone || null,
  });
  if (insertError) return json({ error: insertError.message }, 400);
  const row = Array.isArray(intent) ? intent[0] : intent;
  if (!row?.id) return json({ error: "Création de transaction impossible" }, 500);

  try {
    // Contrat générique d'exemple : adapter le chemin et les champs au fournisseur retenu.
    const response = await fetch(`${providerBase.replace(/\/$/, "")}/payments`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${providerKey}`, "idempotency-key": row.id },
      body: JSON.stringify({
        reference: row.id, amount: amountXof, currency: "XOF", channel: provider,
        customer_phone: phone || undefined, description: productName || "NEXORA GLOBAL",
        callback_url: `${url}/functions/v1/payment-webhook`, return_url: returnUrl,
      }),
    });
    const providerResult = await response.json().catch(() => ({}));
    if (!response.ok || !providerResult.checkout_url || !providerResult.reference) {
      await admin.from("ng_payment_intents").update({ status: "failed", failure_reason: "provider_init_failed" }).eq("id", row.id);
      return json({ error: "Le prestataire n'a pas accepté la demande de paiement." }, 502);
    }
    await admin.from("ng_payment_intents").update({
      provider_reference: String(providerResult.reference),
      checkout_url: String(providerResult.checkout_url),
      status: "pending",
    }).eq("id", row.id);
    return json({ paymentIntentId: row.id, status: "pending", checkoutUrl: providerResult.checkout_url });
  } catch (_error) {
    await admin.from("ng_payment_intents").update({ status: "failed", failure_reason: "provider_unreachable" }).eq("id", row.id);
    return json({ error: "Prestataire temporairement injoignable." }, 502);
  }
});
