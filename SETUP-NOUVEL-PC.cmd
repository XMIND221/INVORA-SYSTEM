@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion

echo.
echo  ============================================
echo   INVORA — Installation nouvel ordinateur
echo  ============================================
echo.

cd /d "%~dp0"
echo Dossier projet : %CD%
echo.

where git >nul 2>&1
if errorlevel 1 (
  echo [ERREUR] Git n'est pas installe. Installez Git for Windows puis relancez ce script.
  echo https://git-scm.com/download/win
  pause
  exit /b 1
)

where node >nul 2>&1
if errorlevel 1 (
  echo [ERREUR] Node.js n'est pas installe. Installez Node 20 LTS puis relancez.
  echo https://nodejs.org/
  pause
  exit /b 1
)

echo Git  : 
git --version
echo Node :
node -v
echo npm  :
call npm -v
echo.

if not exist ".env" (
  echo Creation .env depuis .env.example ...
  copy /Y ".env.example" ".env" >nul
  echo [ACTION] Ouvrez .env et remplissez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY
) else (
  echo .env deja present — OK
)

if not exist "apps\mobile\.env" (
  echo Creation apps\mobile\.env depuis .env.example ...
  copy /Y "apps\mobile\.env.example" "apps\mobile\.env" >nul
  echo [ACTION] Ouvrez apps\mobile\.env et remplissez EXPO_PUBLIC_SUPABASE_*
) else (
  echo apps\mobile\.env deja present — OK
)

echo.
echo Installation dependances racine ...
call npm install
if errorlevel 1 (
  echo [ERREUR] npm install racine a echoue.
  pause
  exit /b 1
)

echo.
echo Installation dependances mobile ...
call npm install --prefix apps\mobile
if errorlevel 1 (
  echo [ERREUR] npm install mobile a echoue.
  pause
  exit /b 1
)

echo.
echo Sync env mobile depuis .env racine si possible ...
call npm run mobile:sync-env 2>nul

echo.
echo  ============================================
echo   Installation terminee
echo  ============================================
echo.
echo  Dossier complet : %CD%
echo.
echo  Prochaines etapes :
echo    1. Remplir .env et apps\mobile\.env ^(cles Supabase^)
echo    2. Web  : npm run dev
echo    3. Mobile : 2-DEMARRER-EXPO.cmd  ou  npm run mobile
echo.
echo  Guide : docs\SETUP_NOUVEL_ORDINATEUR.md
echo.
pause
