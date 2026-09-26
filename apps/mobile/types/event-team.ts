export type TeamMission =
  | 'accueil'
  | 'scanner'
  | 'securite'
  | 'vip'
  | 'backstage'
  | 'media'
  | 'partenaire'
  | 'logistique'
  | 'coordination'
  | 'custom';

export type TeamMemberStatus =
  | 'invited'
  | 'active'
  | 'on_break'
  | 'offline'
  | 'departed'
  | 'inactive';

export type TeamAttendanceAction = 'arrived' | 'break_start' | 'break_end' | 'departed';

export type TeamAnnouncementPriority = 'normal' | 'urgent' | 'info';

export type TeamOrgSection = {
  teamCode: string;
  label: string;
  sortOrder: number;
  memberCount: number;
  presentCount: number;
};

export type TeamMemberRow = {
  id: string;
  staffId: string;
  displayName: string | null;
  email: string | null;
  phone: string | null;
  userId: string | null;
  mission: TeamMission;
  missionLabel: string;
  teamCode: string | null;
  teamLabel: string | null;
  memberStatus: TeamMemberStatus;
  zoneAccess: string[];
  supervisorId: string | null;
  lastSeenAt: string | null;
  activatedAt: string | null;
  permissions: string[];
  badgeReference: string | null;
  inviteLink?: string | null;
  inviteCode?: string | null;
  nextShift: { startsAt: string; endsAt: string; postLabel: string } | null;
};

export type TeamInviteResult = {
  memberId: string;
  staffId: string;
  inviteId: string;
  inviteCode: string;
  inviteToken: string;
  inviteLink: string;
  badgeReference: string;
  /** QR identité terrain scannable au Jour J (`invora://badge/…`). */
  badgeQr: string;
  mission: TeamMission;
  missionLabel: string;
  zoneAccess: string[];
  /** Siège scanner (Sécurité 1000 FCFA / 1 crédit ; FALCON 2000 FCFA / 1 crédit). */
  seatId?: string;
  amountFcfa?: number;
  creditsCharged?: number;
  /** Code Jour J à saisir dans l’app Scanner (sans parcours orga). */
  jourJCode?: string;
  jourJCodeId?: string;
  jourJShareLink?: string;
  accessTypeCode?: string;
  accessTypeLabel?: string;
  expiresAt?: string;
};

export type TeamDashboard = {
  totalStaff: number;
  present: number;
  onBreak: number;
  absent: number;
  late: number;
  activeScanners: number;
  orgChart: TeamOrgSection[];
  recentAnnouncements: TeamAnnouncement[];
  scannerDashboard: Record<string, unknown>;
};

export type TeamAnnouncement = {
  id: string;
  title: string;
  body: string;
  priority: TeamAnnouncementPriority;
  publishedAt: string;
  targetMissions?: TeamMission[];
  targetTeamCodes?: string[];
};

export type TeamShift = {
  id: string;
  memberId: string;
  postLabel: string;
  zoneCode: string | null;
  supervisorId: string | null;
  startsAt: string;
  endsAt: string;
  holderName: string | null;
  mission: TeamMission;
};

export type MyTeamDashboard = {
  found: boolean;
  memberId?: string;
  displayName?: string;
  mission?: TeamMission;
  missionLabel?: string;
  memberStatus?: TeamMemberStatus;
  zoneAccess?: string[];
  permissions?: string[];
  badge?: {
    reference: string;
    qrPayload: string;
    missionLabel: string;
    zoneLabel: string | null;
  };
  shifts?: TeamShift[];
  announcements?: TeamAnnouncement[];
  attendance?: { id: string; action: TeamAttendanceAction; at: string }[];
};

export const TEAM_MISSION_OPTIONS: { mission: TeamMission; label: string }[] = [
  { mission: 'accueil', label: 'Accueil' },
  { mission: 'scanner', label: 'Scanner' },
  { mission: 'securite', label: 'Sécurité' },
  { mission: 'vip', label: 'VIP' },
  { mission: 'backstage', label: 'Backstage' },
  { mission: 'media', label: 'Média' },
  { mission: 'partenaire', label: 'Partenaire' },
  { mission: 'logistique', label: 'Logistique' },
  { mission: 'coordination', label: 'Coordination' },
  { mission: 'custom', label: 'Personnalisé' },
];

export const TEAM_STATUS_LABELS: Record<TeamMemberStatus, string> = {
  invited: 'Invité',
  active: 'Présent',
  on_break: 'En pause',
  offline: 'Hors ligne',
  departed: 'Parti',
  inactive: 'Inactif',
};

export const ATTENDANCE_ACTION_LABELS: Record<TeamAttendanceAction, string> = {
  arrived: 'Arrivée',
  break_start: 'Pause',
  break_end: 'Retour',
  departed: 'Fin de mission',
};
