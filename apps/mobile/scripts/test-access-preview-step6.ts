/**
 * Étape 6 aperçu accès — câblage source.
 * Run: npx tsx apps/mobile/scripts/test-access-preview-step6.ts
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

const repo = join(dirname(fileURLToPath(import.meta.url)), '../../..');
function src(rel: string): string {
  return readFileSync(join(repo, 'apps/mobile', rel), 'utf8');
}

const live = src('lib/access-identity/from-pass.ts');
check('draft_cover_fields', live.includes("'coverUri'") && live.includes("'coverUrl'"));
check('draft_uses_cover', live.includes('draft.coverUri?.trim() || draft.coverUrl?.trim()'));
check('no_forced_null_cover', !live.includes('coverUri: null,\n    qrValue: `INVORA:PREVIEW'));

const pass = src('components/access-identity/OfficialAccessPass.tsx');
check('shows_venue', pass.includes('live.location') && pass.includes('venue'));
check('motif_out_of_flow', pass.includes('StyleSheet.absoluteFill') && pass.includes('<Motif'));
check('no_face_flex_trap', !pass.includes('styles.face') && !pass.includes('elevation: 4'));
check('no_cover_on_access', pass.includes('jamais de photo de couverture'));

const create = src('screens/invora/create.tsx');
check('commit_before_preview', create.includes('commitDraft') && create.includes("create/publish"));
check('sync_items', create.includes('function onChangeItems') && create.includes('onChangeItems={onChangeItems}'));
check('preview_gets_cover', create.includes('coverUri: publishCover || draft.coverUri'));
check('access_preview_only', create.includes('CreateAccessPreviewWorkspace') && !create.includes('CreatePublishWorkspace'));
check('team_at_create', create.includes('teamRolesFromDraft') && create.includes('onChangeTeam'));
check('cta_not_pay', !create.includes('Payer et continuer'));
check('success_pilot_only', create.includes('Pilotez mon événement') && !create.includes('Publier les invitations') && !create.includes('Distribuer les invitations'));
check('publish_cta_olive', create.includes('Pilotez mon événement') && create.includes('variant="primary"') && !create.includes('variant="universe"'));
check('session_reconnect', create.includes('Session expirée') && create.includes("intent: 'create'"));

const claimUi = src('screens/invora/public-claim.tsx');
check('paste_invalid_not_expired', claimUi.includes("setError('link_invalid')"));
const orgaClaim = src('components/invitations/OrganizerAccessWorkspace.tsx');
check('orga_paste_invalid', orgaClaim.includes("setError('link_invalid')"));

const accessWs = src('components/create/CreateAccessWorkspace.tsx');
const accessRow = src('components/create/CreateAccessTypeRow.tsx');
check('default_quota_on_activate', accessWs.includes('defaultQuotaForCreateItem'));
check('team_panel_wired', accessWs.includes('AccessTeamPanel'));
check('scanner_seat_price', accessWs.includes('scannerSeatTariff') && accessWs.includes('Agent scanner'));
check(
  'access_step5_three_tabs',
  accessWs.includes("id: 'types'") &&
    accessWs.includes("id: 'scanner'") &&
    accessWs.includes("id: 'badges'") &&
    accessWs.includes('Accès invités') &&
    accessWs.includes('Badges/équipes') &&
    accessWs.includes('accessibilityRole="tablist"'),
);
const teamPanel = src('components/create/AccessTeamPanel.tsx');
check(
  'badges_like_access_rows',
  teamPanel.includes('Activer') &&
    teamPanel.includes('Tout retirer') &&
    !teamPanel.includes('#8B5CF6') &&
    !teamPanel.includes('Choisir les rôles'),
);
check('compact_access_rows', !accessRow.includes('LinearGradient') && accessRow.includes('minHeight: 44'));
check('sheet_default_qty_create', accessWs.includes('showDefaultQty'));
check(
  'access_recap_block',
  accessWs.includes('AccessRecapBlock') &&
    accessWs.includes('Places') &&
    accessWs.includes('Crédits') &&
    !accessWs.includes('Total estimation') &&
    !accessWs.includes('Récapitulatif'),
);
check(
  'badges_same_grid',
  accessWs.includes('1 badge = 1 crédit') && !accessWs.includes('ne consomme pas de crédits'),
);
check(
  'access_row_live_total',
  accessRow.includes('lineTotalLive') && accessRow.includes('unitPriceFcfa'),
);

const preview = src('components/create/CreateAccessPreviewWorkspace.tsx');
check('preview_qr_disclaimer', preview.includes('aperçu') && preview.includes('entrée'));
check('custom_pass_uses_label', preview.includes("role.code?.startsWith('custom_')"));
check(
  'preview_large_pass',
  src('components/create/InvoraPassCard.tsx').includes('1.586') &&
    !preview.includes("winW < 400 ? 'sm'"),
);
check('preview_type_chips', preview.includes('accessList') && preview.includes('select(i)'));
check(
  'preview_fan_keeps_others',
  preview.includes('accessList') &&
    preview.includes('Accès choisis') &&
    !preview.includes('return <View style={styles.wrap}>{detailPane}</View>'),
);
check(
  'preview_detail_is_page',
  preview.includes('InvoraAccessSheet') && preview.includes('onClose={() => setOpened(null)}'),
);

const passCfg = src('lib/access-identity/pass-config.ts');
check('custom_not_invite', passCfg.includes('passTypeForCustomLabel') && passCfg.includes("normalized.includes('custom_')"));
check('custom_aliases', passCfg.includes('table_dhonneur') && passCfg.includes('protocolaires'));

const passLive = src('components/access-identity/OfficialAccessPass.tsx');
check('preview_status_label', passLive.includes('APERÇU · NON SCANNABLE'));

const credits = src('services/credit-reservation.service.ts');
check('hold_fail_closed', credits.includes("ok: false, skipped: true") && credits.includes('creditHoldSucceeded'));

const wa = src('lib/whatsapp-share.ts');
check('wa_block_claim', wa.includes('whatsAppClaimBlockReason'));

const dist = src('components/distribution/DistributionCenter.tsx');
check('dist_one_cta', dist.includes('WhatsApp ·') && dist.includes('distributeAll'));
check('dist_enqueue_all', !dist.includes('.slice(0, 12)'));
check(
  'dist_personal_wa_until_meta',
  dist.includes('openWhatsAppToPhone') &&
    dist.includes('sendPersonalWhatsApp') &&
    dist.includes('isWhatsAppCloudReady') &&
    dist.includes('distributeInvitationsNow') &&
    dist.includes('invora_invitation_bouton') === false,
);
check('dist_no_batch_cockpit', !dist.includes('Envoyer les') && !dist.includes('sendInAppToGuest'));
check('dist_email_when_set', dist.includes('isGuestEmail') && dist.includes('L’email ne part pas'));

const distSvc = src('services/distribution.service.ts');
check('dist_invoke_parallel', distSvc.includes("functions.invoke('invite-distribute'") && distSvc.includes('distributeInvitationsNow'));
check('dist_channels_email', distSvc.includes('channels?: DistributionChannel[]'));

const hubInviter = src('components/event-hub/InviterHubWorkspace.tsx');
check(
  'hub_social_block',
  hubInviter.includes('cartes-sociales') &&
    hubInviter.includes('Cartes sociales') &&
    !hubInviter.includes('EventSocialCardsBlock'),
);
const hubVendre = src('components/event-hub/VendreHubWorkspace.tsx');
check(
  'hub_vendre_social',
  hubVendre.includes('cartes-sociales') &&
    hubVendre.includes('Cartes sociales') &&
    !hubVendre.includes('EventSocialCardsBlock'),
);
const social = src('components/event-hub/EventSocialCardsBlock.tsx');
check('hub_social_mobile_only', social.includes('mobile 9:16') && !social.includes('instagram-post'));
check('hub_social_no_qr', social.includes('hideQr: true') && social.includes('showQr={false}'));
check(
  'hub_social_route',
  src('app/(tabs)/evenements/[id]/cartes-sociales.tsx').includes('EventSocialCardsScreen') &&
    src('screens/invora/event-modules.tsx').includes('export function EventSocialCardsScreen'),
);
const packCard = src('components/mother-cards/PackMotherCard.tsx');
check('pack_hide_qr_official', packCard.includes('props.showQr === false'));

const engine = src('lib/inviter-engine.ts');
check('guest_email_or_phone', engine.includes('WhatsApp ou email requis') && engine.includes('isGuestEmail'));

const inviteFn = readFileSync(join(repo, 'supabase/functions/invite-distribute/index.ts'), 'utf8');
check(
  'invite_email_channel',
  inviteFn.includes("c === 'email'") && inviteFn.includes('email_not_configured'),
);
const enqueueSql = readFileSync(
  join(repo, 'supabase/migrations/20261011000001_distribution_email_channel.sql'),
  'utf8',
);
check(
  'enqueue_email_if_set',
  enqueueSql.includes("v_ch = 'email' AND v_email IS NOT NULL") &&
    enqueueSql.includes('RETURN jsonb_build_object') &&
    enqueueSql.includes('GRANT EXECUTE'),
);
const claimSql = readFileSync(
  join(repo, 'supabase/migrations/20261012000001_claim_queue_email_channel.sql'),
  'utf8',
);
check(
  'claim_email_and_whatsapp',
  claimSql.includes("nq.channel IN ('email', 'whatsapp')"),
);
const claimFocus = readFileSync(
  join(repo, 'supabase/migrations/20261014000001_claim_queue_for_invitations.sql'),
  'utf8',
);
check('claim_entity_focus', claimFocus.includes('p_entity_ids') && claimFocus.includes('ne.entity_id = ANY(p_entity_ids)'));

const modules = src('screens/invora/event-modules.tsx');
function screenBody(name: string): string {
  const start = modules.indexOf(`export function ${name}`);
  if (start < 0) return '';
  const next = modules.indexOf('export function ', start + 24);
  return next < 0 ? modules.slice(start) : modules.slice(start, next);
}
function hooksBeforeUnavailable(name: string): boolean {
  const body = screenBody(name);
  const gate = body.indexOf('EventUnavailable');
  if (gate < 0) return true;
  const hookHits = ['useHubModuleGuard', 'useExperienceHub', 'useAuth(', 'useQuery(']
    .map((h) => body.indexOf(h))
    .filter((i) => i >= 0);
  return hookHits.every((i) => i < gate);
}
check('dist_hooks_before_unavailable', hooksBeforeUnavailable('DistributionScreen'));
check('studio_hooks_before_unavailable', hooksBeforeUnavailable('StudioScreen'));
check('social_hooks_before_unavailable', hooksBeforeUnavailable('EventSocialCardsScreen'));
check(
  'hub_social_nav_aligned',
  screenBody('EventSocialCardsScreen').includes('showTabs') &&
    !screenBody('EventSocialCardsScreen').includes('<ScrollView'),
);
check('stats_hooks_before_unavailable', hooksBeforeUnavailable('StatistiquesScreen'));

const checkout = src('components/visitor/TicketCheckoutWorkspace.tsx');
check('checkout_login_cta', checkout.includes('Connectez-vous pour acheter'));

const ctx = src('contexts/ExperienceCreateContext.tsx');
check('commit_api', ctx.includes('commitDraft') && ctx.includes('await saveCreateDraft(next)'));

const guests = src('services/inviter-guest.service.ts');
check('guest_add_needs_credits', guests.includes('wallet.remaining < 1') && guests.includes('fetchCreditWalletSummary'));

const failed = cases.filter(([, ok]) => !ok);
for (const [id, ok] of cases) {
  console.log(`${ok ? 'OK' : 'FAIL'}  ${id}`);
}
if (failed.length) {
  console.error(`\n${failed.length} échec(s)`);
  process.exit(1);
}
console.log(`\n${cases.length} checks`);
