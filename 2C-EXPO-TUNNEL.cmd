@echo off
chcp 65001 >nul
title INVORA - Expo TUNNEL (marche toujours)
cd /d "%~dp0"

echo.
echo ========================================
echo  EXPO TUNNEL - iPhone sans Wi-Fi LAN
echo ========================================
echo.
echo Utilisez ceci si le Wi-Fi box ne marche plus.
echo Premier demarrage : 30-90 secondes.
echo.
echo Compte ngrok GRATUIT requis (1 fois) :
echo   https://dashboard.ngrok.com/get-started/your-authtoken
echo   Puis : ngrok config add-authtoken VOTRE_TOKEN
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
set "CI="
set "CONTINUOUS_INTEGRATION="
set EXPO_NO_DEPENDENCY_VALIDATION=1

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\expo-start-tunnel.ps1" -Port 8082

pause
