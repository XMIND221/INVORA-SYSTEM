import * as FileSystem from 'expo-file-system/legacy';
import { supabase } from '@/lib/supabase';
import type {
  ProfessionalApplication,
  ProfessionalApplicationDocument,
  ProfessionalApplicationInput,
  VenueMode,
} from '@/types/professional-application';

const DOCUMENTS_BUCKET = 'professional-documents';

function mapApplicationRow(row: Record<string, unknown>): ProfessionalApplication {
  return {
    id: String(row.id),
    organizerId: String(row.organizer_id),
    establishmentType: row.establishment_type as ProfessionalApplication['establishmentType'],
    establishmentTypeOther: (row.establishment_type_other as string | null) ?? null,
    establishmentName: String(row.establishment_name ?? ''),
    establishmentPublicName: (row.establishment_public_name as string | null) ?? null,
    description: (row.description as string | null) ?? null,
    phone: String(row.phone ?? ''),
    email: String(row.email ?? ''),
    address: String(row.address ?? ''),
    city: String(row.city ?? ''),
    country: String(row.country ?? ''),
    website: (row.website as string | null) ?? null,
    socialLinks: (row.social_links as Record<string, string>) ?? {},
    logoUrl: (row.logo_url as string | null) ?? null,
    respFirstName: String(row.resp_first_name ?? ''),
    respLastName: String(row.resp_last_name ?? ''),
    respFunction: (row.resp_function as string | null) ?? null,
    respPhone: String(row.resp_phone ?? ''),
    respEmail: String(row.resp_email ?? ''),
    payoutMethod: (row.payout_method as ProfessionalApplication['payoutMethod']) ?? null,
    payoutContact: (row.payout_contact as string | null) ?? null,
    venueMode:
      row.venue_mode === 'visitors' || row.venue_mode === 'events' || row.venue_mode === 'both'
        ? row.venue_mode
        : null,
    status: row.status as ProfessionalApplication['status'],
    rejectionReason: (row.rejection_reason as string | null) ?? null,
    venueEventId: (row.venue_event_id as string | null) ?? null,
    createdAt: String(row.created_at ?? ''),
    updatedAt: String(row.updated_at ?? ''),
  };
}

function mapDocumentRow(row: Record<string, unknown>): ProfessionalApplicationDocument {
  return {
    id: String(row.id),
    applicationId: String(row.application_id),
    storagePath: String(row.storage_path),
    label: String(row.label ?? ''),
    uploadedBy: String(row.uploaded_by),
    createdAt: String(row.created_at ?? ''),
  };
}

/** Dossier professionnel du compte connecté — null si aucune demande n'a jamais été soumise.
 * Lit toujours Supabase, jamais un état local : rappelé à chaque ouverture d'écran. */
export async function fetchMyProfessionalApplication(): Promise<ProfessionalApplication | null> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, never>) => ReturnType<typeof supabase.rpc>
  )('get_my_professional_application', {});

  if (error) throw error;
  const row = data as Record<string, unknown> | null;
  return row && row.id ? mapApplicationRow(row) : null;
}

/** Crée ou renvoie une demande (submit_professional_application gère lui-même
 * la logique "insert si aucune / update si pending ou rejected" côté serveur). */
export async function submitProfessionalApplication(
  input: ProfessionalApplicationInput,
): Promise<ProfessionalApplication> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('submit_professional_application', {
    p_establishment_type: input.establishmentType,
    p_establishment_name: input.establishmentName,
    p_phone: input.phone,
    p_email: input.email,
    p_address: input.address,
    p_city: input.city,
    p_resp_first_name: input.respFirstName,
    p_resp_last_name: input.respLastName,
    p_resp_phone: input.respPhone,
    p_resp_email: input.respEmail,
    p_establishment_type_other: input.establishmentTypeOther ?? null,
    p_establishment_public_name: input.establishmentPublicName ?? null,
    p_description: input.description ?? null,
    p_country: input.country ?? 'Sénégal',
    p_website: input.website ?? null,
    p_social_links: input.socialLinks ?? {},
    p_resp_function: input.respFunction ?? null,
    p_payout_method: input.payoutMethod ?? null,
    p_payout_contact: input.payoutContact ?? null,
    p_logo_url: input.logoUrl ?? null,
  });

  if (error) throw error;
  return mapApplicationRow(data as Record<string, unknown>);
}

/** Précise l'activité du lieu (visiteurs / événements / les deux). */
export async function setMyVenueMode(mode: VenueMode): Promise<ProfessionalApplication> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('set_my_venue_mode', { p_mode: mode });

  if (error) throw error;
  return mapApplicationRow(data as Record<string, unknown>);
}

/** Met à jour le logo — dossier approuvé uniquement. */
export async function updateEstablishmentLogo(logoUrl: string): Promise<ProfessionalApplication> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('update_establishment_logo', { p_logo_url: logoUrl });

  if (error) throw error;
  return mapApplicationRow(data as Record<string, unknown>);
}

/** Upload d'un justificatif — bucket privé `professional-documents`, jamais public.
 * Chemin `{organizerId}/{applicationId}/...` : requis par la policy Storage
 * (auth.uid() doit correspondre au premier segment du chemin). */
export async function uploadProfessionalApplicationDocument(
  applicationId: string,
  organizerId: string,
  localUri: string,
  label: string,
): Promise<ProfessionalApplicationDocument> {
  const ext = localUri.split('.').pop()?.toLowerCase()?.split('?')[0] || 'jpg';
  const contentType = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  const path = `${organizerId}/${applicationId}/${Date.now()}.${ext}`;

  const base64 = await FileSystem.readAsStringAsync(localUri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const raw = globalThis.atob(base64);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    bytes[i] = raw.charCodeAt(i);
  }

  const { error: uploadError } = await supabase.storage.from(DOCUMENTS_BUCKET).upload(path, bytes, {
    contentType,
    upsert: false,
  });
  if (uploadError) throw uploadError;

  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, string>) => ReturnType<typeof supabase.rpc>
  )('add_professional_application_document', {
    p_application_id: applicationId,
    p_storage_path: path,
    p_label: label,
  });
  if (error) throw error;
  return mapDocumentRow(data as Record<string, unknown>);
}

export async function listProfessionalApplicationDocuments(
  applicationId: string,
): Promise<ProfessionalApplicationDocument[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, string>) => ReturnType<typeof supabase.rpc>
  )('list_professional_application_documents', { p_application_id: applicationId });
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map(mapDocumentRow);
}

export const professionalApplicationService = {
  myApplication: fetchMyProfessionalApplication,
  submit: submitProfessionalApplication,
  setVenueMode: setMyVenueMode,
  updateLogo: updateEstablishmentLogo,
  uploadDocument: uploadProfessionalApplicationDocument,
  listDocuments: listProfessionalApplicationDocuments,
};
