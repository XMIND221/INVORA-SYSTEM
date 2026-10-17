import { supabase } from '@/lib/supabase';

async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await (
    supabase.rpc as (name: string, params?: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )(fn, args);
  if (error) throw new Error(error.message);
  return data as T;
}

export type SupportCategory = 'contact' | 'demande' | 'probleme';

export type MySupportTicket = {
  id: string;
  reference: string | null;
  subject: string;
  category: string;
  status: string;
  priority: string;
  createdAt: string;
  lastMessageAt: string;
  lastAuthorRole: string | null;
};

export type MySupportMessage = {
  id: string;
  authorRole: string;
  authorName: string | null;
  body: string;
  createdAt: string;
};

export type MySupportTicketDetail = {
  id: string;
  reference: string | null;
  subject: string;
  category: string;
  status: string;
  createdAt: string;
  messages: MySupportMessage[];
};

export async function listMySupportTickets(): Promise<MySupportTicket[]> {
  const data = await rpc<unknown>('list_my_support_tickets');
  return Array.isArray(data) ? (data as MySupportTicket[]) : [];
}

export async function createMySupportTicket(
  subject: string,
  message: string,
  category: SupportCategory,
): Promise<{ ticketId: string; reference: string | null }> {
  const data = await rpc<{ ticketId?: string; reference?: string | null }>('create_my_support_ticket', {
    p_subject: subject,
    p_message: message,
    p_category: category,
  });
  return { ticketId: String(data.ticketId ?? ''), reference: data.reference ?? null };
}

export async function getMySupportTicket(ticketId: string): Promise<MySupportTicketDetail> {
  const data = await rpc<MySupportTicketDetail>('get_my_support_ticket', { p_ticket_id: ticketId });
  return { ...data, messages: Array.isArray(data.messages) ? data.messages : [] };
}

export async function replyMySupportTicket(ticketId: string, body: string): Promise<void> {
  await rpc('reply_my_support_ticket', { p_ticket_id: ticketId, p_body: body });
}
