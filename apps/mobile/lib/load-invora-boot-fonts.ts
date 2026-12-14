import {
  IBMPlexMono_400Regular,
  IBMPlexMono_500Medium,
  IBMPlexMono_600SemiBold,
} from '@expo-google-fonts/ibm-plex-mono';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from '@expo-google-fonts/manrope';
import {
  PlayfairDisplay_400Regular,
  PlayfairDisplay_400Regular_Italic,
} from '@expo-google-fonts/playfair-display';
import { BebasNeue_400Regular } from '@expo-google-fonts/bebas-neue';
import {
  Cormorant_400Regular,
  Cormorant_500Medium_Italic,
  Cormorant_600SemiBold,
  Cormorant_700Bold,
} from '@expo-google-fonts/cormorant';
import {
  DancingScript_400Regular,
  DancingScript_700Bold,
} from '@expo-google-fonts/dancing-script';
import {
  LibreBaskerville_400Regular,
  LibreBaskerville_700Bold,
} from '@expo-google-fonts/libre-baskerville';
import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import { CormorantSC_600SemiBold, CormorantSC_700Bold } from '@expo-google-fonts/cormorant-sc';
import { GreatVibes_400Regular } from '@expo-google-fonts/great-vibes';
import * as Font from 'expo-font';

/** Manrope + Space Grotesk — assez pour peindre. Ne pas importer ce module depuis _layout (ExpoAsset). */
export function loadCriticalBootFonts() {
  return Font.loadAsync({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    SpaceGrotesk_400Regular,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
    // Titres de l'espace organisateur : chargés tôt pour éviter un saut de police.
    Cormorant_600SemiBold,
    Cormorant_700Bold,
  });
}

export function loadDeferredPackFonts() {
  return Font.loadAsync({
    PlayfairDisplay_400Regular,
    PlayfairDisplay_400Regular_Italic,
    IBMPlexMono_400Regular,
    IBMPlexMono_500Medium,
    IBMPlexMono_600SemiBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Cormorant_400Regular,
    Cormorant_500Medium_Italic,
    Cormorant_600SemiBold,
    Cormorant_700Bold,
    LibreBaskerville_400Regular,
    LibreBaskerville_700Bold,
    BebasNeue_400Regular,
    DancingScript_400Regular,
    DancingScript_700Bold,
    // Typographie « Sacre » de la carte d’accès en cuir.
    CormorantSC_600SemiBold,
    CormorantSC_700Bold,
    GreatVibes_400Regular,
  });
}
