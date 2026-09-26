@echo off
chcp 65001 >nul
title INVORA - Expo Mobile (NE PAS FERMER)
cd /d "%~dp0"

set EXPO_PORT=8082

echo.
echo ========================================
echo  DEMARRER EXPO - INVORA MOBILE
echo ========================================
echo  Dossier : %CD%
echo.

echo %CD% | find /I "\System32\INVORA-SYSTEM" >nul
if not errorlevel 1 (
  echo ERREUR: mauvais dossier System32. Utilisez C:\Dev\Projects\INVORA SYSTEM
  pause
  exit /b 1
)
echo %CD% | find /I "\invora-mobile" >nul
if not errorlevel 1 (
  echo ERREUR: mauvais dossier companion. Utilisez C:\Dev\Projects\INVORA SYSTEM
  pause
  exit /b 1
)
if not exist "apps\mobile\app.json" (
  echo ERREUR: apps\mobile introuvable.
  echo Placez ce fichier a la racine : C:\Dev\Projects\INVORA SYSTEM
  pause
  exit /b 1
)

where node >nul 2>&1
if errorlevel 1 (
  echo ERREUR: Node.js introuvable. Installez Node.js LTS puis relancez.
  pause
  exit /b 1
)

if not exist "apps\mobile\node_modules\expo\bin\cli" (
  echo Expo manquant — installation dans apps\mobile ...
  echo.
  call npm install --prefix apps\mobile
  if errorlevel 1 (
    echo ERREUR: npm install apps\mobile a echoue. Lancez 0-INSTALLER-EXPO.cmd
    pause
    exit /b 1
  )
)

echo Liberation ports 8081 / 8082 / 8083...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\expo-free-ports.ps1"
echo.

if exist "apps\mobile\.env" (
  echo apps\mobile\.env present — sync ignore (conservation du fichier restaure)
) else if exist "scripts\sync-mobile-env.mjs" (
  echo Creation apps\mobile\.env depuis la racine...
  node "%~dp0scripts\sync-mobile-env.mjs"
)
echo.

cd /d "%~dp0apps\mobile"

for /f "usebackq delims=" %%i in (`powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\expo-lan-ip.ps1"`) do set LAN_IP=%%i
if not defined LAN_IP set LAN_IP=192.168.1.4

set "CI="
set "CONTINUOUS_INTEGRATION="
set EXPO_NO_DEPENDENCY_VALIDATION=1
set EXPO_NO_TELEMETRY=1
set EXPO_NO_METRO_WORKSPACE_ROOT=1
set REACT_NATIVE_PACKAGER_HOSTNAME=%LAN_IP%

echo ========================================
echo  SCAN IPHONE - Expo Go
echo ========================================
echo.
echo   exp://%LAN_IP%:%EXPO_PORT%
echo.
echo iPhone : MEME Wi-Fi que ce PC. Expo Go → Enter URL.
echo Ne PAS ouvrir localhost dans Chrome — ca plante Metro (bundle web).
echo Si Metro affiche un AUTRE port, utilisez ce port-la (pas 8082).
echo Fermez Expo Go (swipe) avant de rescanner — il garde l'ancien SDK.
echo.
echo Metro demarre ci-dessous - NE FERMEZ PAS cette fenetre.
echo.

node node_modules\expo\bin\cli start --lan --port %EXPO_PORT% -c
set EXIT_CODE=%ERRORLEVEL%

echo.
if not "%EXIT_CODE%"=="0" (
  echo ERREUR Metro code %EXIT_CODE%
  echo.
  echo --- Que faire ---
  echo 1. Double-clic 1-PAREFEU-EXPO.cmd  ^(Oui = Admin^)  une fois
  echo 2. Fermez TOUTES les fenetres Expo / Metro
  echo 3. Relancez ce script 2-DEMARRER-EXPO.cmd
  echo 4. Telephone : MEME Wi-Fi que le PC ^(pas 4G / VPN^)
  echo 5. Ouvrez Expo Go et scannez le QR
  echo.
) else (
  echo Metro arrete normalement.
)
pause
