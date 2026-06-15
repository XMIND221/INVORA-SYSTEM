@echo off
chcp 65001 >nul
title INVORA - Installation Expo Mobile
cd /d "%~dp0"

echo.
echo ========================================
echo  INSTALLATION EXPO + SUPABASE MOBILE
echo ========================================
echo.
echo NE PAS lancer "npx expo start" a la racine.
echo Tout se passe dans apps\mobile
echo.

call npm run mobile:setup

echo.
echo ========================================
echo  PROCHAINES ETAPES
echo ========================================
echo  1. Double-clic : 1-PAREFEU-EXPO.cmd  (admin, 1 fois)
echo  2. Double-clic : 2-DEMARRER-EXPO.cmd
echo  3. iPhone : Expo Go - Scan QR code
echo.
pause
