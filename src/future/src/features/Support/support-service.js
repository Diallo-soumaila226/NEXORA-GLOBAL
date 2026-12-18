import { supabase } from "../../lib/supabase";

function requireSupabase() {
  if (!supabase) throw new Error("Supabase n'est pas configuré.");
}

export async function createSupportTicket({ subject, category = "general", message }) {
  requireSupabase();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError) throw authError;
  if (!auth?.user) throw new Error("Connectez-vous pour contacter le support.");

  const cleanSubject = String(subject || "").trim();
  const cleanMessage = String(message || "").trim();
  if (!cleanSubject || !cleanMessage) throw new Error("Le sujet et le message sont obligatoires.");

  const { data: ticket, error } = await supabase
    .from("support_tickets")
    .insert({
      user_id: auth.user.id,
      subject: cleanSubject,
      category,
      status: "open",
      priority: "normal",
    })
    .select("*")
    .single();

  if (error) throw error;

  const { error: messageError } = await supabase.from("support_messages").insert({
    ticket_id: ticket.id,
    sender_id: auth.user.id,
    body: cleanMessage,
  });

  if (messageError) throw messageError;
  return ticket;
}

export async function listMySupportTickets() {
  requireSupabase();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError) throw authError;
  if (!auth?.user) throw new Error("Connectez-vous pour consulter vos demandes.");

  const { data, error } = await supabase
    .from("support_tickets")
    .select("*")
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function listTicketMessages(ticketId) {
  requireSupabase();
  const { data, error } = await supabase
    .from("support_messages")
    .select("*")
    .eq("ticket_id", ticketId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function sendSupportMessage(ticketId, body) {
  requireSupabase();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError) throw authError;
  if (!auth?.user) throw new Error("Connectez-vous pour répondre.");

  const cleanBody = String(body || "").trim();
  if (!cleanBody) throw new Error("Le message ne peut pas être vide.");

  const { data, error } = await supabase
    .from("support_messages")
    .insert({ ticket_id: ticketId, sender_id: auth.user.id, body: cleanBody })
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function closeMySupportTicket(ticketId) {
  requireSupabase();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError) throw authError;
  if (!auth?.user) throw new Error("Connectez-vous.");

  const { data, error } = await supabase
    .from("support_tickets")
    .update({ status: "closed", updated_at: new Date().toISOString() })
    .eq("id", ticketId)
    .eq("user_id", auth.user.id)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}
