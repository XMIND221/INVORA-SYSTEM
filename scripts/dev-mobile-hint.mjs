console.log(`
INVORA — mobile

Option A — App native Expo (Phase 13A) — PAS à la racine avec npx expo :
  cd apps\mobile
  copy .env.example .env
  npm install
  npx expo install          (répondre y si demandé)
  npx expo start
  Ou racine : npm run mobile:setup puis npm run mobile
  Scannez le QR avec Expo Go.

Option B — Web sur téléphone (ngrok) :
  Terminal 1: npm run dev
  Terminal 2: npm run tunnel
  Guide: NGROK_MOBILE.md
`);
