import { supabase } from "../lib/supabase";

export async function getFinanceOverview() {
  const [payments, withdrawals, wallets] = await Promise.all([
    supabase.from("ng_payment_intents")
      .select("id,amount_xof,commission_xof,seller_net_xof,status,created_at")
      .order("created_at", { ascending: false }).limit(500),
    supabase.from("ng_withdrawals")
      .select("id,seller_id,amount_xof,provider,phone_e164,status,admin_note,provider_reference,created_at,updated_at")
      .order("created_at", { ascending: false }).limit(250),
    supabase.from("ng_seller_wallets")
      .select("seller_id,available_xof,pending_xof,updated_at"),
  ]);
  for (const result of [payments, withdrawals, wallets]) {
    if (result.error) throw result.error;
  }
  return {
    payments: payments.data ?? [],
    withdrawals: withdrawals.data ?? [],
    wallets: wallets.data ?? [],
  };
}

export async function transitionWithdrawal({ id, action, note = "", providerReference = "" }) {
  const { error } = await supabase.rpc("ng_admin_transition_withdrawal", {
    p_withdrawal_id: id,
    p_action: action,
    p_note: note || null,
    p_provider_reference: providerReference || null,
  });
  if (error) throw error;
}

export async function getFinanceAudit() {
  const { data, error } = await supabase.from("ng_finance_audit")
    .select("id,withdrawal_id,action,previous_status,new_status,note,provider_reference,created_at")
    .order("created_at", { ascending: false }).limit(100);
  if (error) throw error;
  return data ?? [];
}
