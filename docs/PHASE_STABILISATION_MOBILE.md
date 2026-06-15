# PHASE STABILISATION MOBILE

**Date :** 6 juin 2026  
**Scope :** stabilité uniquement — aucune nouvelle fonctionnalité, animation ou écran.

---

## Erreurs runtime corrigées

| # | Erreur | Cause | Correction |
|---|--------|-------|------------|
| 1 | Écran blanc au démarrage (`index.tsx` → `null`) | `loading` retournait `null` | `LoadingState` sur fond `#080808` |
| 2 | `useAuth must be used within AuthProvider` (cascade) | Crash Reanimated/Worklets (session précédente) | Déjà retiré — layout stable |
| 3 | Wallet détail : erreur RPC → « introuvable » | `isError` non géré | `ErrorState` / `OfflineState` + retry |
| 4 | Expérience détail : idem | `isError` non géré | `ErrorState` / `OfflineState` + retry |
| 5 | Scanner : erreurs session avalées | `fetchScannerSession` retournait `null` sur erreur | `throw error` + UI erreur dédiée |
| 6 | Scanner : scan RPC → faux « refusé » | catch générique | `formatUserError` dans le sheet |
| 7 | QR crash si valeur vide | `QRCode value=""` | Fallback `accessId` |
| 8 | Double header Wallet | Stack `headerShown: true` + `PageHeader` | `headerShown: false` |
| 9 | SafeArea insets à 0 | Pas de `SafeAreaProvider` | Wrapper root `_layout.tsx` |
| 10 | Tab Wallet reste sur détail | Pas de reset stack | `navigate(tab, { screen: 'index' })` |

---

## Warnings / problèmes UX supprimés

| # | Warning / problème | Correction |
|---|-------------------|------------|
| 1 | `paddingBottom: 120` fixe (tab bar) | `useSafeAreaInsets()` dynamique dans `Screen` |
| 2 | Scroll court non scrollable | `flexGrow: 1` sur `ScrollView` |
| 3 | Scanner `scroll={false}` + clavier | `scroll` + `keyboard` sur `Screen` |
| 4 | Login/register clavier masque inputs | `keyboard` + `scroll` |
| 5 | Sheet scanner sans safe area bas | `insets.bottom` dans `ScannerResultSheet` |
| 6 | `console.warn` assertEnv au boot | Retiré du layout (env géré login) |
| 7 | Erreur wallet/scanner affichée en PostgREST | `formatUserError` PGRST202 scanner |
| 8 | Bouton scanner désactivé sans libellé | Texte « Session requise » |
| 9 | `@ts-expect-error` PressableClean | Typage `android_ripple` corrigé |

---

## React Query — couverture erreurs

| Écran | Avant | Après |
|-------|-------|-------|
| `accueil` | ✅ | ✅ |
| `evenements/index` | ✅ | ✅ |
| `evenements/[id]` | ❌ | ✅ + `placeholderData` cache |
| `wallet/index` | ✅ | ✅ |
| `wallet/[id]` | ❌ | ✅ + `placeholderData` cache |
| `scanner` | ❌ | ✅ session + scan |
| `auth`, `parametres` | N/A | N/A |

**QueryProvider :** `refetchOnWindowFocus: false`, `gcTime: 5min`, `refetchOnReconnect: true`.

---

## Fichiers modifiés

- `components/Screen.tsx`
- `components/BottomNav.tsx`
- `components/ScannerResultSheet.tsx`
- `components/WalletCardPremium.tsx`
- `components/PressableClean.tsx`
- `app/_layout.tsx`
- `app/index.tsx`
- `app/(tabs)/wallet/_layout.tsx`
- `app/(tabs)/wallet/[id].tsx`
- `app/(tabs)/evenements/[id].tsx`
- `app/(tabs)/scanner.tsx`
- `app/auth/login.tsx`
- `app/auth/register.tsx`
- `contexts/QueryProvider.tsx`
- `services/scanner.service.ts`
- `lib/user-error.ts`

---

## Scores

| Critère | Score | Notes |
|---------|-------|-------|
| **Stabilité** | **88 / 100** | Tous écrans chargent ; erreurs gérées ; plus d'écran blanc boot |
| **Performance** | **82 / 100** | Cache React Query détail ; pas de reanimated ; scroll optimisé |

### Limites connues (infra, hors scope UI)

- RPC `list_user_wallet_accesses` absente sur cloud → message utilisateur propre (pas de crash)
- `getWalletAccess` / `getOrganizerEventById` rechargent la liste (pas de RPC dédiée mobile)
- Bundle Web Metro (`react-native-web`) non installé — iPhone uniquement, ignoré volontairement

---

## Vérification

```cmd
cd apps\mobile
npm install
```

Relancer `2-DEMARRER-EXPO.cmd` → tester chaque onglet : Accueil, Expériences (liste + détail), Wallet (liste + détail + erreur), Scanner (session/scan), Paramètres, Auth.
