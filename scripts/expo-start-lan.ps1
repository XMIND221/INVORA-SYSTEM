# INVORA Mobile — Expo LAN + QR (iPhone Expo Go)
param([int]$Port = 8082)

$repoRoot = Split-Path $PSScriptRoot -Parent
$mobileDir = Join-Path $repoRoot 'apps\mobile'
$expoCli = Join-Path $mobileDir 'node_modules\expo\bin\cli'

Set-Location $mobileDir

if (-not (Test-Path $expoCli)) {
  Write-Host 'ERREUR: expo non installe. Lancez 0-INSTALLER-EXPO.cmd' -ForegroundColor Red
  exit 1
}

# Desactiver CI mode (sinon pas de QR, pas de hot reload)
foreach ($name in @('CI', 'CONTINUOUS_INTEGRATION', 'BUILD_ID', 'BUILD_NUMBER')) {
  if (Test-Path "Env:$name") { Remove-Item "Env:$name" -Force }
}
$env:EXPO_NO_DEPENDENCY_VALIDATION = '1'
$env:EXPO_NO_TELEMETRY = '1'
$env:EXPO_NO_METRO_WORKSPACE_ROOT = '1'
$hideNics = Join-Path $PSScriptRoot 'expo-hide-hotspot-nics.cjs'
$nodeOpts = @()
if ($env:NODE_OPTIONS) { $nodeOpts += $env:NODE_OPTIONS }
if (-not ($env:NODE_OPTIONS -match 'max-old-space-size')) {
  $nodeOpts += '--max-old-space-size=8192'
}
if (Test-Path $hideNics) {
  $hideNicsUnix = ($hideNics -replace '\\', '/')
  $nodeOpts += "--require=$hideNicsUnix"
}
$env:NODE_OPTIONS = ($nodeOpts -join ' ').Trim()

. (Join-Path $PSScriptRoot 'expo-lan-ip.ps1')
$ip = Get-ExpoLanIp

if ($ip) {
  $env:REACT_NATIVE_PACKAGER_HOSTNAME = $ip
  $env:EXPO_PACKAGER_HOSTNAME = $ip
  $env:RCT_METRO_HOST = $ip
}

$expUrl = if ($ip) { "exp://${ip}:${Port}" } else { "exp://192.168.1.4:${Port}" }

Write-Host ''
Write-Host '========================================' -ForegroundColor Cyan
Write-Host ' INVORA EXPO — SCAN IPHONE' -ForegroundColor Cyan
Write-Host '========================================' -ForegroundColor Cyan
Write-Host ''
Write-Host 'URL Expo Go (Enter URL manually) :' -ForegroundColor Yellow
Write-Host "  $expUrl" -ForegroundColor Green -BackgroundColor DarkBlue
Write-Host ''
Write-Host 'iPhone : MEME Wi-Fi que ce PC. Expo Go → Enter URL.' -ForegroundColor White
Write-Host 'Ne pas ouvrir localhost dans Chrome — ce port est Metro, pas l''app.' -ForegroundColor Yellow
Write-Host ''

# npx Windows (system32) quitte sans demarrer Metro — utiliser node + cli local
& node $expoCli start --lan --port $Port -c
$code = $LASTEXITCODE
if ($null -ne $code -and $code -ne 0) {
  Write-Host "Expo arrete (code $code)" -ForegroundColor Red
  exit $code
}
