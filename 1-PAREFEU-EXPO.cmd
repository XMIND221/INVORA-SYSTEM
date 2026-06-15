@echo off
chcp 65001 >nul
title INVORA - Pare-feu Expo (ADMIN)
echo.
echo ========================================
echo  ETAPE 1 - PAREFEU (une seule fois)
echo ========================================
echo.
echo Une fenetre ADMIN va s'ouvrir.
echo Cliquez OUI / YES si Windows demande.
echo.
pause
powershell -Command "Start-Process powershell -Verb RunAs -Wait -ArgumentList '-ExecutionPolicy Bypass -NoProfile -File \"%~dp0scripts\expo-firewall.ps1\"'"
echo.
echo Pare-feu termine. Passez a l'etape 2 : 2-DEMARRER-EXPO.cmd
echo.
pause
