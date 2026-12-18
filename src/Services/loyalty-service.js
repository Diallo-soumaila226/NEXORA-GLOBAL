import { supabase } from '../lib/supabase.js';

const fail = (error) => { if (error) throw error; };

export async function getLoyaltySummary(userId) {
  const [{ data: profile, error: profileError }, { data: history, error: historyError }] = await Promise.all([
    supabase.from('loyalty_accounts').select('user_id, points_balance, lifetime_points, updated_at').eq('user_id', userId).maybeSingle(),
    supabase.from('loyalty_transactions').select('id, points, transaction_type, description, created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(20),
  ]);
  fail(profileError); fail(historyError);
  return { account: profile ?? { user_id: userId, points_balance: 0, lifetime_points: 0 }, history: history ?? [] };
}

export async function listRewards({ activeOnly = true } = {}) {
  let query = supabase.from('loyalty_rewards').select('id, title, description, points_cost, stock, is_active, image_url').order('points_cost');
  if (activeOnly) query = query.eq('is_active', true);
  const { data, error } = await query;
  fail(error); return data ?? [];
}

// À appeler uniquement après confirmation serveur du paiement de la commande.
export async function awardPurchasePoints({ userId, points, orderId, description = 'Points attribués après achat confirmé' }) {
  const { data, error } = await supabase.rpc('award_loyalty_points', {
    p_user_id: userId, p_points: points, p_order_id: orderId, p_description: description,
  });
  fail(error); return data;
}

export async function redeemReward(rewardId) {
  const { data, error } = await supabase.rpc('redeem_loyalty_reward', { p_reward_id: rewardId });
  fail(error); return data;
}

export async function saveReward(reward) {
  const payload = {
    title: reward.title?.trim(), description: reward.description?.trim() || null,
    points_cost: Number(reward.points_cost), stock: reward.stock === '' ? null : Number(reward.stock),
    is_active: Boolean(reward.is_active), image_url: reward.image_url?.trim() || null,
  };
  if (!payload.title || !Number.isInteger(payload.points_cost) || payload.points_cost < 1 || (payload.stock !== null && (!Number.isInteger(payload.stock) || payload.stock < 0))) {
    throw new Error('Vérifiez le titre, le coût en points et le stock.');
  }
  const query = reward.id
    ? supabase.from('loyalty_rewards').update(payload).eq('id', reward.id)
    : supabase.from('loyalty_rewards').insert(payload);
  const { data, error } = await query.select().single(); fail(error); return data;
}

export async function deleteReward(rewardId) {
  const { error } = await supabase.from('loyalty_rewards').delete().eq('id', rewardId); fail(error);
}
