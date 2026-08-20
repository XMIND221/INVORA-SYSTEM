/**
 * Wire expo-router files to Lovable-ported INVORA screens.
 * Run: node scripts/wire-invora-routes.mjs
 */
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/** @type {Record<string, { module: string; export: string }>} */
const ROUTES = {
  'app/auth/enter.tsx': { module: '@/screens/invora/auth', export: 'AuthEnterScreen' },
  'app/auth/verify.tsx': { module: '@/screens/invora/auth', export: 'AuthVerifyScreen' },
  'app/auth/password.tsx': { module: '@/screens/invora/auth', export: 'AuthPasswordScreen' },
  'app/(tabs)/accueil.tsx': { module: '@/screens/invora/tabs', export: 'AccueilScreen' },
  'app/(tabs)/evenements/index.tsx': { module: '@/screens/invora/tabs', export: 'EvenementsListScreen' },
  'app/(tabs)/wallet/index.tsx': { module: '@/screens/invora/tabs', export: 'WalletIndexScreen' },
  'app/(tabs)/wallet/[id].tsx': { module: '@/screens/invora/tabs', export: 'WalletDetailScreen' },
  'app/(tabs)/wallet/history.tsx': { module: '@/screens/invora/tabs', export: 'WalletHistoryScreen' },
  'app/(tabs)/compte/index.tsx': { module: '@/screens/invora/tabs', export: 'CompteIndexScreen' },
  'app/(tabs)/compte/identite.tsx': { module: '@/screens/invora/tabs', export: 'CompteIdentiteScreen' },
  'app/(tabs)/compte/notifications.tsx': { module: '@/screens/invora/tabs', export: 'CompteNotificationsScreen' },
  'app/(tabs)/compte/historique.tsx': { module: '@/screens/invora/tabs', export: 'CompteHistoriqueScreen' },
  'app/(tabs)/compte/activite.tsx': { module: '@/screens/invora/tabs', export: 'CompteActiviteScreen' },
  'app/(tabs)/compte/profil-public.tsx': { module: '@/screens/invora/tabs', export: 'CompteProfilPublicScreen' },
  'app/(tabs)/compte/preferences.tsx': { module: '@/screens/invora/tabs', export: 'ComptePreferencesScreen' },
  'app/(tabs)/compte/securite.tsx': { module: '@/screens/invora/tabs', export: 'CompteSecuriteScreen' },
  'app/(tabs)/evenements/create/intent.tsx': { module: '@/screens/invora/create', export: 'CreateIntentScreen' },
  'app/(tabs)/evenements/create/category.tsx': { module: '@/screens/invora/create', export: 'CreateCategoryScreen' },
  'app/(tabs)/evenements/create/photo.tsx': { module: '@/screens/invora/create', export: 'CreatePhotoScreen' },
  'app/(tabs)/evenements/create/gestion.tsx': { module: '@/screens/invora/create', export: 'CreateGestionScreen' },
  'app/(tabs)/evenements/create/essentiel.tsx': { module: '@/screens/invora/create', export: 'CreateEssentielScreen' },
  'app/(tabs)/evenements/create/participants.tsx': { module: '@/screens/invora/create', export: 'CreateParticipantsScreen' },
  'app/(tabs)/evenements/create/publish/index.tsx': { module: '@/screens/invora/create', export: 'CreatePublishScreen' },
  'app/(tabs)/evenements/create/publish/success.tsx': { module: '@/screens/invora/create', export: 'CreatePublishSuccessScreen' },
  'app/(tabs)/evenements/[id]/index.tsx': { module: '@/screens/invora/hub', export: 'HubEventScreen' },
  'app/(tabs)/evenements/[id]/preparer.tsx': { module: '@/screens/invora/event-modules', export: 'PreparerScreen' },
  'app/(tabs)/evenements/[id]/jour-j.tsx': { module: '@/screens/invora/event-modules', export: 'JourJScreen' },
  'app/(tabs)/evenements/[id]/studio.tsx': { module: '@/screens/invora/event-modules', export: 'StudioScreen' },
  'app/(tabs)/evenements/[id]/supports.tsx': { module: '@/screens/invora/event-modules', export: 'SupportsScreen' },
  'app/(tabs)/evenements/[id]/statistiques.tsx': { module: '@/screens/invora/event-modules', export: 'StatistiquesScreen' },
  'app/(tabs)/evenements/[id]/scanner-share.tsx': { module: '@/screens/invora/event-modules', export: 'ScannerShareScreen' },
  'app/(tabs)/evenements/[id]/activite.tsx': { module: '@/screens/invora/event-modules', export: 'ActiviteScreen' },
  'app/(tabs)/evenements/[id]/parametres.tsx': { module: '@/screens/invora/event-modules', export: 'ParametresScreen' },
  'app/(tabs)/evenements/[id]/collaborateurs.tsx': { module: '@/screens/invora/event-modules', export: 'CollaborateursScreen' },
  'app/(tabs)/evenements/[id]/mes-acces/index.tsx': { module: '@/screens/invora/event-modules', export: 'MesAccesScreen' },
  'app/(tabs)/evenements/[id]/mes-acces/[code].tsx': { module: '@/screens/invora/event-modules', export: 'MesAccesDetailScreen' },
  'app/(tabs)/evenements/[id]/mes-acces/distribute.tsx': { module: '@/screens/invora/event-modules', export: 'DistributionScreen' },
  'app/(tabs)/evenements/[id]/invites.tsx': { module: '@/screens/invora/event-modules', export: 'InvitesScreen' },
  'app/(tabs)/evenements/[id]/invitations.tsx': { module: '@/screens/invora/event-modules', export: 'InvitationsScreen' },
  'app/(tabs)/evenements/[id]/equipe/index.tsx': { module: '@/screens/invora/event-modules', export: 'EquipeScreen' },
  'app/(tabs)/evenements/[id]/equipe/members.tsx': { module: '@/screens/invora/event-modules', export: 'EquipeMembersScreen' },
  'app/(tabs)/evenements/[id]/equipe/roles.tsx': { module: '@/screens/invora/event-modules', export: 'EquipeRolesScreen' },
  'app/(tabs)/evenements/[id]/equipe/journal.tsx': { module: '@/screens/invora/event-modules', export: 'EquipeJournalScreen' },
  'app/(tabs)/evenements/[id]/equipe/distribute.tsx': { module: '@/screens/invora/event-modules', export: 'EquipeDistributeScreen' },
  'app/(tabs)/evenements/[id]/pass-digitaux.tsx': { module: '@/screens/invora/event-modules', export: 'PassDigitauxScreen' },
  'app/(tabs)/evenements/[id]/badges.tsx': { module: '@/screens/invora/event-modules', export: 'BadgesScreen' },
  'app/(tabs)/evenements/[id]/billets/index.tsx': { module: '@/screens/invora/event-modules-part2', export: 'BilletsScreen' },
  'app/(tabs)/evenements/[id]/billets/create.tsx': { module: '@/screens/invora/event-modules-part2', export: 'BilletsCreateScreen' },
  'app/(tabs)/evenements/[id]/billets/[typeId].tsx': { module: '@/screens/invora/event-modules-part2', export: 'BilletsDetailScreen' },
  'app/(tabs)/evenements/[id]/participants.tsx': { module: '@/screens/invora/event-modules-part2', export: 'ParticipantsScreen' },
  'app/(tabs)/evenements/[id]/wallet.tsx': { module: '@/screens/invora/event-modules-part2', export: 'WalletEventScreen' },
  'app/(tabs)/evenements/[id]/partenaires.tsx': { module: '@/screens/invora/event-modules-part2', export: 'PartenairesScreen' },
  'app/(tabs)/scanner/index.tsx': { module: '@/screens/invora/public-finance-scanner', export: 'ScannerScreen' },
  'app/(tabs)/scanner/result-valid.tsx': { module: '@/screens/invora/public-finance-scanner', export: 'ScannerResultValidScreen' },
  'app/(tabs)/scanner/result-denied.tsx': { module: '@/screens/invora/public-finance-scanner', export: 'ScannerResultDeniedScreen' },
  'app/(tabs)/finance/index.tsx': { module: '@/screens/invora/public-finance-scanner', export: 'FinanceIndexScreen' },
  'app/(tabs)/finance/transactions.tsx': { module: '@/screens/invora/public-finance-scanner', export: 'FinanceTransactionsScreen' },
  'app/(tabs)/finance/retraits.tsx': { module: '@/screens/invora/public-finance-scanner', export: 'FinanceRetraitsScreen' },
  'app/(tabs)/finance/partenaire.tsx': { module: '@/screens/invora/public-finance-scanner', export: 'FinancePartenaireScreen' },
  'app/public/index.tsx': { module: '@/screens/invora/public-finance-scanner', export: 'PublicLandingScreen' },
  'app/public/claim.tsx': { module: '@/screens/invora/public-finance-scanner', export: 'PublicClaimScreen' },
  'app/public/access.tsx': { module: '@/screens/invora/public-finance-scanner', export: 'PublicAccessScreen' },
  'app/public/ticket.tsx': { module: '@/screens/invora/public-finance-scanner', export: 'PublicTicketScreen' },
  'app/public/pass.tsx': { module: '@/screens/invora/public-finance-scanner', export: 'PublicPassScreen' },
  'app/public/passes.tsx': { module: '@/screens/invora/public-finance-scanner', export: 'PublicPassesScreen' },
  'app/public/scanner.tsx': { module: '@/screens/invora/public-finance-scanner', export: 'PublicScannerScreen' },
  'app/public/partner.tsx': { module: '@/screens/invora/public-finance-scanner', export: 'PublicPartnerScreen' },
  'app/public/team.tsx': { module: '@/screens/invora/public-finance-scanner', export: 'PublicTeamScreen' },
  'app/public/collaborate.tsx': { module: '@/screens/invora/public-finance-scanner', export: 'PublicCollaborateScreen' },
  'app/public/profile/[slug].tsx': { module: '@/screens/invora/public-finance-scanner', export: 'PublicProfileScreen' },
  'app/design-system.tsx': { module: '@/screens/invora/design-system', export: 'DesignSystemScreen' },
};

for (const [rel, { module, export: name }] of Object.entries(ROUTES)) {
  const file = join(root, rel);
  const content = `export { ${name} as default } from '${module}';\n`;
  writeFileSync(file, content, 'utf8');
  console.log('wired', rel);
}

console.log(`Done: ${Object.keys(ROUTES).length} routes`);
