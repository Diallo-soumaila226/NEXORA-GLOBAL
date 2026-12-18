import { supabase } from "../lib/supabase";
import { validatePaymentInput } from "./payment-validation";

export async function createPaymentIntent(input) {
  const validation = validatePaymentInput(input);
  if (!validation.valid) {
    const error = new Error("Vérifie les informations de paiement.");
    error.fields = validation.errors;
    throw error;
  }
  const { data, error } = await supabase.functions.invoke("create-payment", {
    body: {
      orderId: input.orderId,
      sellerId: input.sellerId,
      amountXof: input.amountXof,
      provider: input.provider,
      phone: input.phone || null,
      productName: input.productName || "Commande NEXORA GLOBAL",
    },
  });
  if (error) throw error;
  if (!data?.paymentIntentId) throw new Error("Réponse de paiement invalide.");
  return data;
}

export async function getPaymentIntent(paymentIntentId) {
  const { data, error } = await supabase
    .from("ng_payment_intents")
    .select("id,order_id,amount_xof,commission_xof,seller_net_xof,status,provider,checkout_url,created_at,updated_at")
    .eq("id", paymentIntentId)
    .single();
  if (error) throw error;
  return data;
}

export async function listMyPayments() {
  const { data, error } = await supabase
    .from("ng_payment_intents")
    .select("id,order_id,amount_xof,status,provider,created_at,updated_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return data ?? [];
}
