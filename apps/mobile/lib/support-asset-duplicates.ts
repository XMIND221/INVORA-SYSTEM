import type { CreativeAsset } from '@/types/creative';

export type SupportAssetCopy = CreativeAsset & {
  localId: string;
  sourceAssetId: string;
  isCopy: true;
};

export function duplicateSupportAsset(asset: CreativeAsset): SupportAssetCopy {
  return {
    ...asset,
    id: `local-${asset.id}-${Date.now()}`,
    localId: `local-${asset.id}-${Date.now()}`,
    sourceAssetId: asset.id,
    label: `${asset.label} (copie)`,
    isCopy: true,
    spec: { ...asset.spec, duplicatedFrom: asset.id, editable: true },
  };
}

export function isSupportAssetCopy(asset: CreativeAsset | SupportAssetCopy): asset is SupportAssetCopy {
  return 'isCopy' in asset && asset.isCopy === true;
}
