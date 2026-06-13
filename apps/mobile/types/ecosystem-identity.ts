export type PassportTotals = {
  eventsParticipated: number;
  eventsCreated: number;
  eventsStaff: number;
  eventsPartner: number;
};

export type UniversalProfileRole = {
  role: string;
  source: string;
};

export type UniversalProfile = {
  userId: string;
  invoraId: string;
  slug: string;
  qrPayload: string;
  profileUrl: string;
  publicName: string | null;
  publicBio: string | null;
  publicAvatar: string | null;
  publicCity: string | null;
  isPublic: boolean;
  fullName: string | null;
  avatarUrl: string | null;
  primaryRole: string;
  activeRole: string | null;
  roles: UniversalProfileRole[];
  passport: PassportTotals;
};

export type PublicProfile = {
  invoraId: string;
  slug: string;
  publicName: string | null;
  publicBio: string | null;
  publicAvatar: string | null;
  publicCity: string | null;
  qrPayload: string;
  profileUrl: string;
  stats: PassportTotals;
};

export type UpdatePublicProfileInput = {
  publicName?: string;
  publicBio?: string;
  publicAvatar?: string;
  publicCity?: string;
  isPublic?: boolean;
};
