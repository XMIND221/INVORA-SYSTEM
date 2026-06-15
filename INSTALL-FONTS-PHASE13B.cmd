@echo off
chcp 65001 >nul
title INVORA - Installer polices Phase 13B
cd /d "%~dp0apps\mobile"

echo.
echo Installation Inter + Playfair + expo-linear-gradient...
echo.

call npm install @expo-google-fonts/inter@0.4.1 @expo-google-fonts/playfair-display@0.4.1 expo-linear-gradient@15.0.7 --legacy-peer-deps
if errorlevel 1 (
  echo ECHEC npm install
  pause
  exit /b 1
)

if not exist "node_modules\@expo-google-fonts\inter" (
  echo ERREUR: @expo-google-fonts/inter toujours absent
  pause
  exit /b 1
)

echo.
echo OK — Relancez 2-DEMARRER-EXPO.cmd puis Reload JS sur iPhone.
echo.
pause
