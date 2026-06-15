export type {
  ArtDirection,
  ComposedHeadline,
  ComposedSignature,
  SignatureCanvasProps,
  SignatureComposerInput,
  SignaturePalette,
  SignatureTemplateId,
} from '@/lib/signature-canvas/types';

export { composeSignature, formatEventDatePremium } from '@/lib/signature-canvas/composer';
export { hasUploadedPhoto } from '@/lib/signature-canvas/types';
export {
  artDirectionForKit,
  hasSignatureCanvas,
  signatureTemplateIdForKit,
  MARIAGE_DIRECTIONS,
} from '@/lib/signature-canvas/registry';
