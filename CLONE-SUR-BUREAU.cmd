@echo off
chcp 65001 >nul
echo.
echo  INVORA — Clone sur le Bureau
echo  ============================
echo.

set "DEST=%USERPROFILE%\Desktop\INVORA SYSTEM"

if exist "%DEST%\.git" (
  echo Le dossier existe deja : %DEST%
  echo Mise a jour depuis GitHub ...
  cd /d "%DEST%"
  git pull origin master
  if errorlevel 1 (
    echo [ERREUR] git pull a echoue.
    pause
    exit /b 1
  )
  echo.
  echo Lancement installation ...
  call "%DEST%\SETUP-NOUVEL-PC.cmd"
  exit /b 0
)

if exist "%DEST%" (
  echo [ERREUR] Le dossier existe mais n'est pas un depot Git :
  echo   %DEST%
  echo Renommez-le ou supprimez-le puis relancez ce script.
  pause
  exit /b 1
)

echo Clone vers : %DEST%
echo.
cd /d "%USERPROFILE%\Desktop"
git clone https://github.com/XMIND221/INVORA-SYSTEM.git "INVORA SYSTEM"
if errorlevel 1 (
  echo [ERREUR] git clone a echoue. Verifiez Git et votre connexion internet.
  pause
  exit /b 1
)

cd /d "%DEST%"
echo.
echo Clone OK. Installation ...
call "%DEST%\SETUP-NOUVEL-PC.cmd"
