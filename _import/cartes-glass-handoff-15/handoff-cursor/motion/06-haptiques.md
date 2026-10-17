# 06 — Haptiques

API : `expo-haptics`. Utiliser celle déjà présente dans le projet.

| Événement métier | Appel | Intensité | Moment exact |
|---|---|---|---|
| Publication réussie | `notificationAsync(Success)` | forte | réception de la confirmation serveur (t 0 de 01) |
| Ouverture du pass (facultatif) | `impactAsync(Light)` | légère | t 180 de 02 (début du sceau), première ouverture seulement |
| Scan accepté | `notificationAsync(Success)` | forte | réception du verdict (t 0 de 03) |
| Scan refusé | `notificationAsync(Error)` | forte | réception du verdict (t 0 de 04) |
| Réseau indisponible | `notificationAsync(Warning)` | moyenne | une fois par perte de connexion |
| Réclamation réussie | `notificationAsync(Success)` | forte | confirmation serveur, en même temps que le reflet de 05 |
| Invité ajouté | `impactAsync(Light)` | légère | après insertion confirmée |
| Sélection (chip, catégorie, zone) | `selectionAsync()` | très légère | au changement de valeur, pas au simple toucher |
| WhatsApp envoyé | `impactAsync(Light)` | légère | au retour dans l'app, uniquement si le statut est confirmé |
| Étape suivante / précédente | aucune | — | — |

## Règles
1. **Une haptique par événement métier.** Dédupliquer avec une clé (`scanId`, `eventId`, `passId`) stockée dans un `useRef(new Set())`.
2. **Jamais dans le rendu.** Pas d'appel dans un `useAnimatedStyle`, un worklet ou une boucle de rendu. Appeler depuis le callback métier, ou via `runOnJS` en fin d'animation si nécessaire.
3. **Scanner :** au moins 400 ms entre deux haptiques. Si deux verdicts arrivent plus vite, seul le dernier vibre.
4. **Web :** no-op (`Platform.OS !== 'web'`).
5. **Android :** `notificationAsync` est simulé par expo-haptics, c'est acceptable. Respecter le réglage « vibrations » de l'app s'il existe.
6. **Réduction des animations :** les haptiques restent actives.

```ts
const fired = useRef(new Set<string>());
export function hapticOnce(key: string, fn: () => Promise<void>) {
  if (Platform.OS === 'web' || fired.current.has(key)) return;
  fired.current.add(key);
  fn().catch(() => {});
}
// hapticOnce(`scan:${scanId}`, () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
```
