@echo off
chcp 65001 >nul
title INVORA - Expo iOS (partage connexion PC)
cd /d "%~dp0"

echo.
echo ========================================
echo  EXPO iOS - SANS NGROK
echo ========================================
echo.
echo ETAPE A - Sur ce PC (Windows) :
echo   Parametres - Reseau - Partage de connexion
echo   Activez "Partage de connexion" = ON
echo.
echo ETAPE B - Sur iPhone :
echo   Reglages - Wi-Fi - connectez-vous au reseau
echo   du PC (ex: "DESKTOP-xxxxx")
echo.
echo ETAPE C - Pare-feu (1 fois) : 1-PAREFEU-EXPO.cmd en admin
echo.
pause

if not exist "apps\mobile\node_modules\expo" (
  echo Lancez 0-INSTALLER-EXPO.cmd
  pause
  exit /b 1
)

call npm run mobile:sync-env
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\expo-free-ports.ps1"

cd /d "%~dp0apps\mobile"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\expo-start-hotspot.ps1" -Port 8082

pause
