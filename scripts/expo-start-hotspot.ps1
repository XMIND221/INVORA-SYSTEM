# Expo LAN via partage de connexion Windows (iPhone iOS — sans ngrok)
param([int]$Port = 8082)

$repoRoot = Split-Path $PSScriptRoot -Parent
$mobileDir = Join-Path $repoRoot 'apps\mobile'

Set-Location $mobileDir

# IP du partage de connexion Windows (souvent 192.168.137.1)
$ip = (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
  Where-Object { $_.IPAddress -match '^192\.168\.137\.' } |
  Select-Object -First 1 -ExpandProperty IPAddress)

if (-not $ip) {
  $ip = (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object { $_.IPAddress -match '^192\.168\.' } |
    Select-Object -First 1 -ExpandProperty IPAddress)
}

if ($ip) {
  $env:REACT_NATIVE_PACKAGER_HOSTNAME = $ip
}

$expUrl = if ($ip) { "exp://${ip}:${Port}" } else { "exp://192.168.137.1:${Port}" }

Write-Host ''
Write-Host '========== IPHONE iOS — SANS NGROK ==========' -ForegroundColor Magenta
Write-Host '1. PC : Parametres - Partage de connexion = ON' -ForegroundColor White
Write-Host '2. iPhone : Wi-Fi - connectez au hotspot du PC' -ForegroundColor White
Write-Host '3. Expo Go - Enter URL manually :' -ForegroundColor White
Write-Host "   $expUrl" -ForegroundColor Green -BackgroundColor DarkBlue
Write-Host '4. Ou scannez le QR ci-dessous' -ForegroundColor White
Write-Host '=============================================' -ForegroundColor Magenta
Write-Host ''

foreach ($name in @('CI', 'CONTINUOUS_INTEGRATION')) {
  if (Test-Path "Env:$name") { Remove-Item "Env:$name" -Force }
}
$env:EXPO_NO_DEPENDENCY_VALIDATION = '1'
Start-Process powershell -WindowStyle Hidden -ArgumentList @(
  '-NoProfile', '-Command', "Start-Sleep -Seconds 12; Start-Process 'http://localhost:$Port'"
) | Out-Null
$expoCli = Join-Path $mobileDir 'node_modules\expo\bin\cli'
& node $expoCli start --lan --port $Port
