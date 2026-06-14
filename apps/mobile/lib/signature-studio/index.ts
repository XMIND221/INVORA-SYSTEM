export {
  CREATIVE_FAMILIES,
  CREATIVE_LINES,
  familyForLine,
  lineById,
  linesForFamily,
  type CreativeFamily,
  type CreativeFamilyId,
  type CreativeLine,
  type CreativeLineId,
} from '@/lib/signature-studio/lines';

export {
  SIGNATURE_MASTERS,
  SIGNATURE_MASTER_MAP,
  mastersForLine,
  type SignatureMasterId,
  type SignatureMasterMeta,
} from '@/lib/signature-studio/masters';

export {
  resolveSignaturePack,
  topLinesForSlug,
  defaultLineForSlug,
  signaturePackCacheKey,
} from '@/lib/signature-studio/packs';

export {
  buildStyleKitsFromSignaturePack,
  defaultFamilyForSlug,
  kitsForFamily,
  kitsForLine,
  styleKitFromMasterId,
} from '@/lib/signature-studio/resolver';

export const SIGNATURE_STUDIO_VERSION = 2;
export const SIGNATURE_MASTER_COUNT = 50;
