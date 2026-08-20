export type {

  CommunityCardSpec,

  CommunityLayoutId,

  EducationCardSpec,

  EducationLayoutId,

  HeritageBorder,

  HeritageCardSpec,

  HeritageMotif,

  InstitutionnelCardSpec,

  InstitutionnelLayoutId,

  BusinessCardSpec,

  BusinessLayoutId,

  ReligionCardSpec,

  ReligionLayoutId,

  OfficialMotherCardLayout,

  OfficialMotherCardMeta,

  PrestigeCardSpec,

  PrestigeVariant,

} from './types';



export { resolveMotherCardAssetUri, motherCardImageSource } from './resolve-asset-uri';



export {

  FAMILLE_CELEBRATIONS_CARDS,

  FAMILLE_CELEBRATIONS_FAMILY_ID,

  FAMILLE_CELEBRATIONS_FAMILY_LABEL,

  familleCelebrationsCardByLabel,

  familleCelebrationsFamilyImageUri,

  familleCelebrationsImageUri,

  familleCelebrationsModule,

  familleCelebrationsUriByCategoryLabel,

  type FamilleCelebrationsCardId,

  type FamilleCelebrationsCardMeta,

} from './famille-celebrations-pack';



export {

  CULTURE_TRADITION_CARDS,

  CULTURE_TRADITION_FAMILY_ID,

  CULTURE_TRADITION_FAMILY_LABEL,

  cultureTraditionCardByLabel,

  cultureTraditionFamilyImageUri,

  cultureTraditionImageUri,

  cultureTraditionModule,

  cultureTraditionUriByCategoryLabel,

  type CultureTraditionCardId,

} from './culture-tradition-pack';



export {

  EDUCATION_JEUNESSE_CARDS,

  EDUCATION_JEUNESSE_FAMILY_ID,

  EDUCATION_JEUNESSE_FAMILY_LABEL,

  educationJeunesseCardByLabel,

  educationJeunesseFamilyImageUri,

  educationJeunesseImageUri,

  educationJeunesseModule,

  educationJeunesseUriByCategoryLabel,

  type EducationJeunesseCardId,

} from './education-jeunesse-pack';



export {

  PRESTIGE_PRIVE_CARDS,

  PRESTIGE_PRIVE_FAMILY_ID,

  PRESTIGE_PRIVE_FAMILY_LABEL,

  prestigePriveCardByLabel,

  prestigePriveFamilyImageUri,

  prestigePriveImageUri,

  prestigePriveModule,

  prestigePriveUriByCategoryLabel,

  type PrestigePriveCardId,

} from './prestige-prive-pack';



export {

  ASSOCIATIONS_COMMUNAUTES_CARDS,

  ASSOCIATIONS_COMMUNAUTES_FAMILY_ID,

  ASSOCIATIONS_COMMUNAUTES_FAMILY_LABEL,

  associationsCommunautesCardByLabel,

  associationsCommunautesFamilyImageUri,

  associationsCommunautesImageUri,

  associationsCommunautesModule,

  associationsCommunautesUriByCategoryLabel,

  type AssociationsCommunautesCardId,

} from './associations-communautes-pack';



export {

  INSTITUTIONNEL_OFFICIEL_CARDS,

  INSTITUTIONNEL_OFFICIEL_FAMILY_ID,

  INSTITUTIONNEL_OFFICIEL_FAMILY_LABEL,

  institutionnelOfficielCardByLabel,

  institutionnelOfficielFamilyImageUri,

  institutionnelOfficielImageUri,

  institutionnelOfficielModule,

  institutionnelOfficielUriByCategoryLabel,

  type InstitutionnelOfficielCardId,

} from './institutionnel-officiel-pack';



export {

  BUSINESS_PROFESSIONNEL_CARDS,

  BUSINESS_PROFESSIONNEL_FAMILY_ID,

  BUSINESS_PROFESSIONNEL_FAMILY_LABEL,

  businessProfessionnelCardByLabel,

  businessProfessionnelFamilyImageUri,

  businessProfessionnelImageUri,

  businessProfessionnelModule,

  businessProfessionnelUriByCategoryLabel,

  type BusinessProfessionnelCardId,

} from './business-professionnel-pack';



export {

  RELIGION_SPIRITUALITE_CARDS,

  RELIGION_SPIRITUALITE_FAMILY_ID,

  RELIGION_SPIRITUALITE_FAMILY_LABEL,

  religionSpiritualiteCardByLabel,

  religionSpiritualiteFamilyImageUri,

  religionSpiritualiteImageUri,

  religionSpiritualiteModule,

  religionSpiritualiteUriByCategoryLabel,

  type ReligionSpiritualiteCardId,

} from './religion-spiritualite-pack';



import { familleCelebrationsCardByLabel } from './famille-celebrations-pack';

import { cultureTraditionCardByLabel } from './culture-tradition-pack';

import { educationJeunesseCardByLabel } from './education-jeunesse-pack';

import { prestigePriveCardByLabel } from './prestige-prive-pack';

import { associationsCommunautesCardByLabel } from './associations-communautes-pack';

import { institutionnelOfficielCardByLabel } from './institutionnel-officiel-pack';

import { businessProfessionnelCardByLabel } from './business-professionnel-pack';

import { religionSpiritualiteCardByLabel } from './religion-spiritualite-pack';

import type { OfficialMotherCardMeta } from './types';



/** Métadonnées pack officiel pour un label de sous-catégorie (tous packs connus). */

export function officialMotherCardByLabel(label: string): OfficialMotherCardMeta | undefined {

  return (

    familleCelebrationsCardByLabel(label) ??

    cultureTraditionCardByLabel(label) ??

    educationJeunesseCardByLabel(label) ??

    prestigePriveCardByLabel(label) ??

    associationsCommunautesCardByLabel(label) ??

    institutionnelOfficielCardByLabel(label) ??

    businessProfessionnelCardByLabel(label) ??

    religionSpiritualiteCardByLabel(label)

  );

}

export {
  resolveMotherCopy,
  packAmbianceLine,
  motherSubtitlePlaceholder,
  type MotherCopySlots,
  type MotherCopyLive,
} from './copy-templates';


