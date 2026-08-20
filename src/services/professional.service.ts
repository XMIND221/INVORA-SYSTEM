import { supabase } from '@/supabase/client';
import { STORAGE_BUCKETS } from '@/lib/constants';
import { getSignedUrl, uploadFile } from '@/supabase/storage';
import type {
  AdminVenueRow,
  ProfessionalApplication,
  ProfessionalApplicationDocument,
  ProfessionalApplicationInput,
  ProfessionalApplicationStatus,
  VenueChecklist,
} from '@/types/professional';

function mapAdminVenueRow(row: Record<string, unknown>): AdminVenueRow {
  return {
    id: String(row.id),
    title: String(row.title ?? ''),
    description: (row.description as string | null) ?? null,
    coverUrl: (row.cover_url as string | null) ?? null,
    locationAddress: (row.location_address as string | null) ?? null,
    visibility: row.visibility as AdminVenueRow['visibility'],
    status: String(row.status ?? ''),
    establishmentType: (row.establishment_type as AdminVenueRow['establishmentType']) ?? null,
    establishmentName: (row.establishment_name as string | null) ?? null,
    city: (row.city as string | null) ?? null,
    applicationStatus: row.application_status as ProfessionalApplicationStatus,
    organizerId: String(row.organizer_id),
    createdAt: String(row.created_at ?? ''),
    publishedAt: (row.published_at as string | null) ?? null,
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
    respFirstName: String(row.resp_first_name ?? ''),
    respLastName: String(row.resp_last_name ?? ''),
    respFunction: (row.resp_function as string | null) ?? null,
    respPhone: String(row.resp_phone ?? ''),
    respEmail: String(row.resp_email ?? ''),
    payoutMethod: (row.payout_method as ProfessionalApplication['payoutMethod']) ?? null,
    payoutContact: (row.payout_contact as string | null) ?? null,
    status: row.status as ProfessionalApplicationStatus,
    rejectionReason: (row.rejection_reason as string | null) ?? null,
    venueEventId: (row.venue_event_id as string | null) ?? null,
    reviewedAt: (row.reviewed_at as string | null) ?? null,
    createdAt: String(row.created_at ?? ''),
    updatedAt: String(row.updated_at ?? ''),
  };
}

/** Dossier professionnel de l'utilisateur connecté — RPC backend uniquement (RLS: propre ligne). */
export async function fetchMyApplication(): Promise<ProfessionalApplication | null> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, never>) => ReturnType<typeof supabase.rpc>
  )('get_my_professional_application', {});

  if (error) throw error;
  const row = data as Record<string, unknown> | null;
  return row && row.id ? mapApplicationRow(row) : null;
}

/** Soumet ou renvoie une demande — statut toujours décidé côté serveur. */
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
  });

  if (error) throw error;
  return mapApplicationRow(data as Record<string, unknown>);
}

/** Crée le lieu (événement) du dossier approuvé — enveloppe create_experience(). */
export async function createProfessionalVenue(input: {
  title: string;
  description?: string;
  locationAddress?: string;
  coverUrl?: string;
}): Promise<string> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('create_professional_venue', {
    p_title: input.title,
    p_description: input.description ?? null,
    p_location_address: input.locationAddress ?? null,
    p_cover_url: input.coverUrl ?? null,
  });

  if (error) throw error;
  return String(data);
}

export async function updateVenueProfile(
  eventId: string,
  fields: {
    contactPhone?: string;
    contactEmail?: string;
    website?: string;
    socialLinks?: Record<string, string>;
    openingHours?: string;
    about?: string;
    history?: string;
    galleryUrls?: string[];
    accessibility?: string;
    parking?: string;
  },
): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('update_venue_profile', {
    p_event_id: eventId,
    p_contact_phone: fields.contactPhone ?? null,
    p_contact_email: fields.contactEmail ?? null,
    p_website: fields.website ?? null,
    p_social_links: fields.socialLinks ?? null,
    p_opening_hours: fields.openingHours ?? null,
    p_about: fields.about ?? null,
    p_history: fields.history ?? null,
    p_gallery_urls: fields.galleryUrls ?? null,
    p_accessibility: fields.accessibility ?? null,
    p_parking: fields.parking ?? null,
  });
  if (error) throw error;
}

export async function updateVenueBasics(
  eventId: string,
  fields: { title?: string; description?: string; locationAddress?: string; coverUrl?: string },
): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, string | null>) => ReturnType<typeof supabase.rpc>
  )('update_venue_basics', {
    p_event_id: eventId,
    p_title: fields.title ?? null,
    p_description: fields.description ?? null,
    p_location_address: fields.locationAddress ?? null,
    p_cover_url: fields.coverUrl ?? null,
  });
  if (error) throw error;
}

export async function publishProfessionalVenue(eventId: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, string>) => ReturnType<typeof supabase.rpc>
  )('publish_professional_venue', { p_event_id: eventId });
  if (error) throw error;
}

export async function unpublishProfessionalVenue(eventId: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, string>) => ReturnType<typeof supabase.rpc>
  )('unpublish_professional_venue', { p_event_id: eventId });
  if (error) throw error;
}

export async function fetchVenueChecklist(eventId: string): Promise<VenueChecklist> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, string>) => ReturnType<typeof supabase.rpc>
  )('get_professional_venue_checklist', { p_event_id: eventId });
  if (error) throw error;
  const row = (data ?? {}) as Record<string, boolean>;
  return {
    title: !!row.title,
    description: !!row.description,
    address: !!row.address,
    coverImage: !!row.coverImage,
    contactPhone: !!row.contactPhone,
    contactEmail: !!row.contactEmail,
    applicationApproved: !!row.applicationApproved,
    isPublishable: !!row.isPublishable,
  };
}

/** Upload d'un justificatif (bucket privé) + enregistrement des métadonnées. */
export async function uploadApplicationDocument(
  applicationId: string,
  organizerId: string,
  file: File,
  label: string,
): Promise<ProfessionalApplicationDocument> {
  const safeName = file.name.replace(/[^\w.-]+/g, '_').slice(0, 80);
  const path = `${organizerId}/${applicationId}/${Date.now()}-${safeName}`;
  const { error: uploadError } = await uploadFile(STORAGE_BUCKETS.professionalDocuments, path, file);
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

export async function listApplicationDocuments(
  applicationId: string,
): Promise<ProfessionalApplicationDocument[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, string>) => ReturnType<typeof supabase.rpc>
  )('list_professional_application_documents', { p_application_id: applicationId });
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map(mapDocumentRow);
}

export async function removeApplicationDocument(documentId: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, string>) => ReturnType<typeof supabase.rpc>
  )('remove_professional_application_document', { p_document_id: documentId });
  if (error) throw error;
}

/** URL signée temporaire (5 min) — bucket privé, jamais d'URL publique. */
export async function getApplicationDocumentUrl(storagePath: string): Promise<string> {
  const { data, error } = await getSignedUrl(STORAGE_BUCKETS.professionalDocuments, storagePath);
  if (error) throw error;
  return data.signedUrl;
}

/** Admin uniquement — section "Lieux". Aucune donnée financière retournée. */
export async function listVenuesAdmin(
  status?: 'published' | 'unpublished' | 'suspended' | 'pending',
): Promise<AdminVenueRow[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, string | null>) => ReturnType<typeof supabase.rpc>
  )('list_venues_admin', { p_status: status ?? null });
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map(mapAdminVenueRow);
}

export type AdminProfessionalOverview = {
  professionalsPending: number;
  professionalsApproved: number;
  professionalsSuspended: number;
  professionalsRejected: number;
  venuesPublished: number;
  venuesUnpublished: number;
};

/** Admin uniquement — indicateurs "Professionnels"/"Lieux" du dashboard. */
export async function fetchAdminProfessionalOverview(): Promise<AdminProfessionalOverview> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, never>) => ReturnType<typeof supabase.rpc>
  )('get_admin_professional_overview', {});
  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;
  return {
    professionalsPending: Number(row.professionalsPending ?? 0),
    professionalsApproved: Number(row.professionalsApproved ?? 0),
    professionalsSuspended: Number(row.professionalsSuspended ?? 0),
    professionalsRejected: Number(row.professionalsRejected ?? 0),
    venuesPublished: Number(row.venuesPublished ?? 0),
    venuesUnpublished: Number(row.venuesUnpublished ?? 0),
  };
}

/** Admin uniquement — modération d'un lieu (publier/dépublier), sans toucher aux finances. */
export async function adminSetVenueVisibility(
  eventId: string,
  action: 'publish' | 'unpublish',
): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, string>) => ReturnType<typeof supabase.rpc>
  )('admin_set_venue_visibility', { p_event_id: eventId, p_action: action });
  if (error) throw error;
}

/** Admin uniquement — assert_permission('admin.global') vérifié côté serveur. */
export async function reviewProfessionalApplication(
  applicationId: string,
  decision: ProfessionalApplicationStatus,
  rejectionReason?: string,
): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, string | null>) => ReturnType<typeof supabase.rpc>
  )('review_professional_application', {
    p_application_id: applicationId,
    p_decision: decision,
    p_rejection_reason: rejectionReason ?? null,
  });
  if (error) throw error;
}

/** Admin uniquement — liste des dossiers, filtrable par statut. */
export async function fetchApplicationsAdmin(
  status?: ProfessionalApplicationStatus,
): Promise<ProfessionalApplication[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, string | null>) => ReturnType<typeof supabase.rpc>
  )('list_professional_applications_admin', { p_status: status ?? null });
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map(mapApplicationRow);
}

export const professionalService = {
  myApplication: fetchMyApplication,
  submit: submitProfessionalApplication,
  createVenue: createProfessionalVenue,
  updateVenueProfile,
  updateVenueBasics,
  publishVenue: publishProfessionalVenue,
  unpublishVenue: unpublishProfessionalVenue,
  venueChecklist: fetchVenueChecklist,
  review: reviewProfessionalApplication,
  listApplicationsAdmin: fetchApplicationsAdmin,
  listVenuesAdmin,
  adminSetVenueVisibility,
  adminOverview: fetchAdminProfessionalOverview,
  uploadDocument: uploadApplicationDocument,
  listDocuments: listApplicationDocuments,
  removeDocument: removeApplicationDocument,
  documentUrl: getApplicationDocumentUrl,
};
