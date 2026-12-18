import { supabase } from '../lib/supabase';

const fail = (error) => { if (error) throw error; };

export async function listConversations() {
  const { data: auth } = await supabase.auth.getUser();
  setMessagingUserId(auth.user?.id ?? null);
  const { data, error } = await supabase
    .from('ng_conversations')
    .select('id, subject, updated_at, ng_messages(id, body, sender_id, created_at, read_at)')
    .order('updated_at', { ascending: false });
  fail(error);
  return (data ?? []).map((c) => ({
    ...c,
    messages: [...(c.ng_messages ?? [])].sort((a, b) => new Date(a.created_at) - new Date(b.created_at)),
    unreadCount: (c.ng_messages ?? []).filter((m) => !m.read_at && m.sender_id !== getCurrentUserId()).length,
  }));
}

let currentUserId = null;
export function setMessagingUserId(id) { currentUserId = id; }
export function getCurrentUserId() { return currentUserId; }

export async function createConversation({ subject, participantIds }) {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error('Connectez-vous pour démarrer une conversation.');
  setMessagingUserId(auth.user.id);
  const { data, error } = await supabase.from('ng_conversations')
    .insert({ subject: subject?.trim() || 'Nouvelle conversation', created_by: auth.user.id })
    .select('id').single();
  fail(error);
  const members = [...new Set([auth.user.id, ...(participantIds ?? [])])];
  const { error: memberError } = await supabase.from('ng_conversation_members')
    .insert(members.map((user_id) => ({ conversation_id: data.id, user_id })));
  fail(memberError);
  return data.id;
}

export async function sendMessage(conversationId, body) {
  const clean = String(body ?? '').trim();
  if (!clean) throw new Error('Le message ne peut pas être vide.');
  if (clean.length > 5000) throw new Error('Le message dépasse 5 000 caractères.');
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error('Session expirée. Veuillez vous reconnecter.');
  setMessagingUserId(auth.user.id);
  const { data, error } = await supabase.from('ng_messages')
    .insert({ conversation_id: conversationId, sender_id: auth.user.id, body: clean })
    .select('*').single();
  fail(error);
  await supabase.from('ng_conversations').update({ updated_at: new Date().toISOString() }).eq('id', conversationId);
  return data;
}

export async function markConversationRead(conversationId) {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return;
  setMessagingUserId(auth.user.id);
  const { error } = await supabase.from('ng_messages').update({ read_at: new Date().toISOString() })
    .eq('conversation_id', conversationId).neq('sender_id', auth.user.id).is('read_at', null);
  fail(error);
}

export async function reportMessage(messageId, reason) {
  const cleanReason = String(reason ?? '').trim();
  if (!cleanReason) throw new Error('Précisez le motif du signalement.');
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error('Connectez-vous pour signaler un message.');
  const { error } = await supabase.from('ng_message_reports')
    .insert({ message_id: messageId, reporter_id: auth.user.id, reason: cleanReason });
  fail(error);
}

export async function listMessageReports() {
  const { data, error } = await supabase.from('ng_message_reports')
    .select('id, reason, status, created_at, message:ng_messages(id, body, sender_id, conversation_id)')
    .order('created_at', { ascending: false });
  fail(error);
  return data ?? [];
}

export async function updateReportStatus(reportId, status) {
  if (!['reviewed', 'dismissed', 'action_taken'].includes(status)) throw new Error('Statut invalide.');
  const { error } = await supabase.from('ng_message_reports').update({ status }).eq('id', reportId);
  fail(error);
}
