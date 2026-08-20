@echo off
chcp 65001 >nul
title INVORA - Expo Mobile (NE PAS FERMER)
cd /d "%~dp0"

set EXPO_PORT=8082

echo.
echo ========================================
echo  DEMARRER EXPO - INVORA MOBILE
echo ========================================
echo.

if not exist "apps\mobile\node_modules\expo\bin\cli" (
  echo ERREUR: Lancez d'abord 0-INSTALLER-EXPO.cmd
  pause
  exit /b 1
)

where node >nul 2>&1
if errorlevel 1 (
  echo ERREUR: Node.js introuvable. Installez Node.js LTS puis relancez.
  pause
  exit /b 1
)

echo Liberation ports 8081 / 8082...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\expo-free-ports.ps1"
echo.

call npm run mobile:sync-env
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
echo.
echo Metro demarre ci-dessous - NE FERMEZ PAS cette fenetre.
echo.

node node_modules\expo\bin\cli start --lan --port %EXPO_PORT%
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
  if "%EXIT_CODE%"=="-1073740791" (
    echo Code -1073740791 = Node/Metro a plante.
    echo Essayez ensuite dans CMD :
    echo   cd apps\mobile
    echo   npx expo start --lan --port 8082 -c
  )
) else (
  echo Metro arrete normalement.
)
pause
