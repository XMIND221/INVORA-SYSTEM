import { supabase } from '@/lib/supabase';
import { formatNetworkError } from '@/lib/format-network-error';

export type InvoiceLine = {
  key: 'invitations' | 'scanner' | 'credits' | 'seating' | string;
  label: string;
  quantity?: number;
  amountFcfa?: number;
  covered?: number;
  alreadyPaid?: boolean;
};

export type InvoiceOption = { key: string; label: string; description?: string; amountFcfa?: number };

export type InvoicePreview = {
  invitations: number;
  scannerSeats: number;
  seating: boolean;
  seatingAlreadyPaid: boolean;
  walletBalance: number;
  creditsToBuy: number;
  lines: InvoiceLine[];
  options: InvoiceOption[];
  /** Pack de messages WhatsApp retenu (code du catalogue) ou null. */
  messagePack?: string | null;
  messagePacks?: MessagePackChoice[];
  totalFcfa: number;
};

export type MessagePackChoice = { code: string; messages: number; amountFcfa: number };

export type OrganizerInvoice = {
  id: string;
  number: string;
  token: string;
  status: 'sent' | 'paid' | 'cancelled';
  revision: number;
  eventId: string;
  eventTitle: string;
  invitations: number;
  scannerSeats: number;
  seating: boolean;
  messagePack?: string | null;
  lines: InvoiceLine[];
  totalFcfa: number;
  paidAt: string | null;
};

function fail(error: { message?: string } | null, fallback: string): never {
  throw new Error(formatNetworkError(error?.message || fallback));
}

export async function previewEventInvoice(input: {
  eventId: string;
  invitations: number;
  scannerSeats: number;
  seating: boolean;
  messagePack?: string | null;
}): Promise<InvoicePreview> {
  const { data, error } = await supabase.rpc('preview_event_invoice', {
    p_event_id: input.eventId,
    p_invitations: input.invitations,
    p_scanner_seats: input.scannerSeats,
    p_seating: input.seating,
    p_message_pack: input.messagePack ?? null,
  });
  if (error) fail(error, 'invoice_preview_failed');
  return data as InvoicePreview;
}

export async function finalizeEventInvoice(input: {
  eventId: string;
  invitations: number;
  scannerSeats: number;
  seating: boolean;
  whatsapp: string;
  messagePack?: string | null;
}): Promise<{ nothingToPay: boolean; invoice: OrganizerInvoice | null }> {
  const { data, error } = await supabase.rpc('finalize_event_invoice', {
    p_event_id: input.eventId,
    p_invitations: input.invitations,
    p_scanner_seats: input.scannerSeats,
    p_seating: input.seating,
    p_whatsapp: input.whatsapp,
    p_message_pack: input.messagePack ?? null,
  });
  if (error) fail(error, 'invoice_finalize_failed');
  const row = data as { nothingToPay?: boolean; invoice?: OrganizerInvoice };
  return { nothingToPay: Boolean(row?.nothingToPay), invoice: row?.invoice ?? null };
}

export async function sendInvoiceOnWhatsApp(invoiceId: string, resend = false): Promise<{ sent: boolean; reason?: string }> {
  const { data, error } = await supabase.functions.invoke('invoice-whatsapp-send', { body: { invoiceId, resend } });
  if (error) return { sent: false, reason: error.message };
  return data as { sent: boolean; reason?: string };
}

export async function getEventOpenInvoice(eventId: string): Promise<OrganizerInvoice | null> {
  const { data, error } = await supabase.rpc('get_event_open_invoice', { p_event_id: eventId });
  if (error) fail(error, 'invoice_read_failed');
  return (data as OrganizerInvoice | null) ?? null;
}
