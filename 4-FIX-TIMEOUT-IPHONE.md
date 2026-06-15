# Fix — Request timed out (Expo Go)

## Votre erreur

`exp://192.168.1.4:8082` → **timeout**

Souvent : **mauvais port** (8082 alors que Metro tourne sur **8081**) ou **pare-feu Windows**.

---

## Procédure (dans l'ordre)

### 1. Admin — pare-feu (obligatoire)

Double-clic **`1-PAREFEU-EXPO.cmd`** → **Oui** (admin).

### 2. Fermer tous les CMD / Expo

Fermez toutes les fenêtres noires ouvertes.

### 3. Démarrer Expo

Double-clic **`2-DEMARRER-EXPO.cmd`**

Attendez la ligne :

```
Metro waiting on exp://192.168.1.4:8081
```

**Ne fermez pas** la fenêtre.

### 4. iPhone

1. **Réglages → Wi‑Fi** : même réseau que le PC
2. Désactiver **VPN**
3. **Réglages → Données cellulaires → Wi‑Fi Assist** : OFF (test)
4. **Expo Go** → **Enter URL manually**
5. Tapez **exactement** ce que Metro affiche, ex. :

```
exp://192.168.1.4:8081
```

**Pas 8082** si le PC affiche 8081.

---

## Checklist

| Problème | Solution |
|----------|----------|
| Port 8082 sur iPhone, Metro sur 8081 | Utiliser le **même port** que le terminal |
| Fenêtre CMD fermée | Metro arrêté → relancer 2-DEMARRER-EXPO |
| Pare-feu | 1-PAREFEU-EXPO.cmd en admin |
| 4G / autre Wi‑Fi | Même Wi‑Fi que le PC |
| Box « isolation AP » | Empêche téléphone → PC ; désactiver dans box ou partagez connexion PC |

---

## Test PC

Pendant que Metro tourne, sur le PC ouvrez :

```
http://localhost:8081
```

Si ça ne charge pas → Metro n'est pas démarré.
