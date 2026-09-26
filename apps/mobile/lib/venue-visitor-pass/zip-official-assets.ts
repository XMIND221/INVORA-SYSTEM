import type { ImageSourcePropType } from 'react-native';
import type { EstablishmentType } from '@/types/professional-application';

/** Captures 360×700 du ZIP « INVORA Digital Pass v1 - bordures variees ». */
export const ZIP_OFFICIAL_PASS: Record<
  EstablishmentType,
  { front: ImageSourcePropType; back: ImageSourcePropType }
> = {
  musee: {
    front: require('@/assets/venue-visitor-pass/zip/01-musee-front.png'),
    back: require('@/assets/venue-visitor-pass/zip/01-musee-back.png'),
  },
  institution_culturelle: {
    front: require('@/assets/venue-visitor-pass/zip/02-institution_culturelle-front.png'),
    back: require('@/assets/venue-visitor-pass/zip/02-institution_culturelle-back.png'),
  },
  galerie: {
    front: require('@/assets/venue-visitor-pass/zip/03-galerie-front.png'),
    back: require('@/assets/venue-visitor-pass/zip/03-galerie-back.png'),
  },
  parc: {
    front: require('@/assets/venue-visitor-pass/zip/04-parc-front.png'),
    back: require('@/assets/venue-visitor-pass/zip/04-parc-back.png'),
  },
  parc_animalier: {
    front: require('@/assets/venue-visitor-pass/zip/05-parc_animalier-front.png'),
    back: require('@/assets/venue-visitor-pass/zip/05-parc_animalier-back.png'),
  },
  parc_attractions: {
    front: require('@/assets/venue-visitor-pass/zip/06-parc_attractions-front.png'),
    back: require('@/assets/venue-visitor-pass/zip/06-parc_attractions-back.png'),
  },
  exposition: {
    front: require('@/assets/venue-visitor-pass/zip/07-exposition-front.png'),
    back: require('@/assets/venue-visitor-pass/zip/07-exposition-back.png'),
  },
  site_touristique: {
    front: require('@/assets/venue-visitor-pass/zip/08-site_touristique-front.png'),
    back: require('@/assets/venue-visitor-pass/zip/08-site_touristique-back.png'),
  },
  centre_culturel: {
    front: require('@/assets/venue-visitor-pass/zip/09-centre_culturel-front.png'),
    back: require('@/assets/venue-visitor-pass/zip/09-centre_culturel-back.png'),
  },
  salle_espace_loisirs: {
    front: require('@/assets/venue-visitor-pass/zip/10-salle_espace_loisirs-front.png'),
    back: require('@/assets/venue-visitor-pass/zip/10-salle_espace_loisirs-back.png'),
  },
  salle_theatre: {
    front: require('@/assets/venue-visitor-pass/zip/11-salle_theatre-front.png'),
    back: require('@/assets/venue-visitor-pass/zip/11-salle_theatre-back.png'),
  },
  complexe_sportif: {
    front: require('@/assets/venue-visitor-pass/zip/12-complexe_sportif-front.png'),
    back: require('@/assets/venue-visitor-pass/zip/12-complexe_sportif-back.png'),
  },
  hotel: {
    front: require('@/assets/venue-visitor-pass/zip/13-hotel-front.png'),
    back: require('@/assets/venue-visitor-pass/zip/13-hotel-back.png'),
  },
  conference: {
    front: require('@/assets/venue-visitor-pass/zip/14-conference-front.png'),
    back: require('@/assets/venue-visitor-pass/zip/14-conference-back.png'),
  },
  foire: {
    front: require('@/assets/venue-visitor-pass/zip/15-foire-front.png'),
    back: require('@/assets/venue-visitor-pass/zip/15-foire-back.png'),
  },
  autre: {
    front: require('@/assets/venue-visitor-pass/zip/16-autre-front.png'),
    back: require('@/assets/venue-visitor-pass/zip/16-autre-back.png'),
  },
};
