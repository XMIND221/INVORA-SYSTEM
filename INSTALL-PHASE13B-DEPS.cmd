@echo off
chcp 65001 >nul
title INVORA - Installer dependances Phase 13B
cd /d "%~dp0apps\mobile"

echo.
echo Installation expo-blur (animations = React Native Animated, compatible Expo Go)...
echo.

call npm install expo-blur@~15.0.7 --legacy-peer-deps
if errorlevel 1 goto fail

if not exist "node_modules\expo-blur\package.json" goto missing_blur

echo.
echo OK - Arretez Metro puis relancez 2-DEMARRER-EXPO.cmd
echo Sur iPhone : Reload JS ou rescannez le QR
echo.
pause
exit /b 0

:fail
echo ECHEC npm install
pause
exit /b 1

:missing_blur
echo ERREUR: expo-blur toujours absent
pause
exit /b 1
