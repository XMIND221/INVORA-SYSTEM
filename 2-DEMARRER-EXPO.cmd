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
set REACT_NATIVE_PACKAGER_HOSTNAME=%LAN_IP%

echo ========================================
echo  SCAN IPHONE - Expo Go
echo ========================================
echo.
echo   exp://%LAN_IP%:%EXPO_PORT%
echo.
echo QR navigateur : http://localhost:%EXPO_PORT%  (ouvre dans 12 sec)
echo iPhone : MEME Wi-Fi que ce PC
echo.
echo Metro demarre ci-dessous - NE FERMEZ PAS cette fenetre.
echo.

start /min cmd /c "timeout /t 12 /nobreak >nul && start http://localhost:%EXPO_PORT%"

node node_modules\expo\bin\cli start --lan --port %EXPO_PORT%
set EXIT_CODE=%ERRORLEVEL%

echo.
if not "%EXIT_CODE%"=="0" (
  echo ERREUR Metro code %EXIT_CODE%
  echo Essayez 1-PAREFEU-EXPO.cmd en administrateur.
) else (
  echo Metro arrete normalement.
)
pause
