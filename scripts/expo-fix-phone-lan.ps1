# Fix connexion iPhone Expo Go — reseau Public + pare-feu (ADMIN requis)
$ErrorActionPreference = 'Stop'

$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
  [Security.Principal.WindowsBuiltInRole]::Administrator
)
if (-not $isAdmin) {
  Write-Host 'ADMIN requis.' -ForegroundColor Red
  exit 1
}

Write-Host ''
Write-Host '=== 1/2 Reseau Wi-Fi -> Prive ===' -ForegroundColor Cyan
$profiles = Get-NetConnectionProfile -ErrorAction SilentlyContinue |
  Where-Object { $_.NetworkCategory -eq 'Public' -and $_.InterfaceAlias -match 'Wi-Fi|WLAN' }

if ($profiles) {
  foreach ($p in $profiles) {
    Set-NetConnectionProfile -InterfaceIndex $p.InterfaceIndex -NetworkCategory Private
    Write-Host "OK : $($p.Name) ($($p.InterfaceAlias)) -> Prive" -ForegroundColor Green
  }
} else {
  Write-Host 'Aucun Wi-Fi Public detecte (deja Prive ou autre interface).' -ForegroundColor Yellow
}

Write-Host ''
Write-Host '=== 2/2 Pare-feu Expo (8081, 8082, ...) ===' -ForegroundColor Cyan
& (Join-Path $PSScriptRoot 'expo-firewall.ps1')

$ip = (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
  Where-Object { $_.IPAddress -match '^192\.168\.' -and $_.IPAddress -notmatch '^192\.168\.137\.' } |
  Select-Object -First 1 -ExpandProperty IPAddress)

Write-Host ''
Write-Host '========== IPHONE EXPO GO ==========' -ForegroundColor Magenta
if ($ip) {
  Write-Host "Enter URL manually : exp://${ip}:8082" -ForegroundColor Green -BackgroundColor DarkBlue
} else {
  Write-Host 'Relancez 2-DEMARRER-EXPO.cmd pour voir l''URL' -ForegroundColor Yellow
}
Write-Host '====================================' -ForegroundColor Magenta
Write-Host ''
