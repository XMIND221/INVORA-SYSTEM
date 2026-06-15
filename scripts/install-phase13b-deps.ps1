# Installation dependances Phase 13B (Reanimated, Blur, Bottom Sheet)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$mobileDir = Join-Path $root 'apps\mobile'

Write-Host ''
Write-Host 'Installation react-native-reanimated + gesture-handler + worklets + expo-blur + bottom-sheet...'
Write-Host ''

Set-Location $mobileDir

npm install react-native-reanimated@~4.1.1 react-native-gesture-handler@~2.28.0 react-native-worklets@~0.8.0 expo-blur@~15.0.7 @gorhom/bottom-sheet@5.1.2 --legacy-peer-deps
if ($LASTEXITCODE -ne 0) {
  Write-Host 'ECHEC npm install' -ForegroundColor Red
  exit 1
}

$reanimated = Join-Path $mobileDir 'node_modules\react-native-reanimated\package.json'
$blur = Join-Path $mobileDir 'node_modules\expo-blur\package.json'

if (-not (Test-Path $reanimated)) {
  Write-Host 'ERREUR: react-native-reanimated toujours absent' -ForegroundColor Red
  exit 1
}
if (-not (Test-Path $blur)) {
  Write-Host 'ERREUR: expo-blur toujours absent' -ForegroundColor Red
  exit 1
}

Write-Host ''
Write-Host 'OK - Arretez Metro (Ctrl+C) puis relancez 2-DEMARRER-EXPO.cmd'
Write-Host 'Sur iPhone : secouez > Reload JS (ou rescannez le QR)'
Write-Host ''
