# INVORA Mobile — Expo tunnel (ngrok via @expo/ngrok)
# Nécessite un token gratuit : https://dashboard.ngrok.com/get-started/your-authtoken
#   ngrok config add-authtoken VOTRE_TOKEN
# ou dans apps/mobile/.env : NGROK_AUTHTOKEN=VOTRE_TOKEN

param([int]$Port = 8081)

$repoRoot = Split-Path $PSScriptRoot -Parent
$mobileDir = Join-Path $repoRoot 'apps\mobile'

function Import-DotEnv([string]$path) {
  if (-not (Test-Path $path)) { return }
  Get-Content $path | ForEach-Object {
    $line = $_.Trim()
    if ($line -eq '' -or $line.StartsWith('#')) { return }
    if ($line -match '^([^=]+)=(.*)$') {
      $key = $matches[1].Trim()
      $val = $matches[2].Trim().Trim('"').Trim("'")
      Set-Item -Path "env:$key" -Value $val
    }
  }
}

Set-Location $mobileDir
Import-DotEnv (Join-Path $mobileDir '.env')
Import-DotEnv (Join-Path $repoRoot '.env')

if (-not $env:NGROK_AUTHTOKEN) {
  $ngrokYml = Join-Path $env:USERPROFILE '.ngrok2\ngrok.yml'
  $ngrokYmlNew = Join-Path $env:LOCALAPPDATA 'ngrok\ngrok.yml'
  if (-not (Test-Path $ngrokYml) -and -not (Test-Path $ngrokYmlNew)) {
    Write-Host 'NGROK_AUTHTOKEN manquant.' -ForegroundColor Red
    Write-Host '1. Compte gratuit https://ngrok.com' -ForegroundColor Yellow
    Write-Host '2. ngrok config add-authtoken VOTRE_TOKEN' -ForegroundColor Yellow
    Write-Host '   ou ajoutez NGROK_AUTHTOKEN=... dans apps\mobile\.env' -ForegroundColor Yellow
    Write-Host ''
    Write-Host 'Alternative sans tunnel : .\scripts\expo-start-lan.ps1' -ForegroundColor Cyan
    exit 1
  }
}

Write-Host 'Demarrage Expo en mode tunnel (peut prendre 30-60 s)...' -ForegroundColor Cyan
Set-Location $mobileDir
& npx expo start --tunnel --port $Port -c
