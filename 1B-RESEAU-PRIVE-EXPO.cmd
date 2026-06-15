@echo off
chcp 65001 >nul
title INVORA - Reseau prive + pare-feu (ADMIN)
echo.
echo ========================================
echo  FIX iPhone timeout - Reseau PUBLIC
echo ========================================
echo.
echo Votre Wi-Fi est souvent en "Public" sur Windows.
echo Expo est bloque tant que le pare-feu n'autorise pas Public.
echo.
echo Cette fenetre va demander ADMIN (Oui).
echo.
pause
powershell -Command "Start-Process powershell -Verb RunAs -Wait -ArgumentList '-ExecutionPolicy Bypass -NoProfile -File \"%~dp0scripts\expo-fix-phone-lan.ps1\"'"
echo.
echo Ensuite relancez 2-DEMARRER-EXPO.cmd
echo iPhone : exp://ADRESSE_AFFICHEE:8082
echo.
pause
