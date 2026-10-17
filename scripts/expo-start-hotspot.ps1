# Expo LAN via partage de connexion Windows (iPhone iOS — sans ngrok)
param([int]$Port = 8082)

$repoRoot = Split-Path $PSScriptRoot -Parent
$mobileDir = Join-Path $repoRoot 'apps\mobile'

Set-Location $mobileDir

# Partage de connexion Windows : l'iPhone joint 192.168.137.1, pas le Wi-Fi de la box.
$ip = (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
  Where-Object { $_.IPAddress -eq '192.168.137.1' } |
  Select-Object -First 1 -ExpandProperty IPAddress)

if (-not $ip) {
  Write-Host ''
  Write-Host 'Partage de connexion éteint, ou pas encore prêt.' -ForegroundColor Red
  Write-Host 'Activez-le, attendez 10 secondes, puis relancez ce script.' -ForegroundColor Yellow
  Write-Host 'Ne pas utiliser 192.168.1.59 : le téléphone sur le hotspot ne l''atteint pas.' -ForegroundColor Yellow
  exit 1
}

$freeMb = [math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1024)
if ($freeMb -lt 1500) {
  Write-Host "Mémoire physique libre : ${freeMb} Mo. Le bundle utilise le fichier d'échange." -ForegroundColor Yellow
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
$env:EXPO_NO_METRO_WORKSPACE_ROOT = '1'
$env:NODE_OPTIONS = '--max-old-space-size=3072'
$expoCli = Join-Path $mobileDir 'node_modules\expo\bin\cli'
& node $expoCli start --lan --port $Port
