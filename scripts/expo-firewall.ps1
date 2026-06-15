# Pare-feu Windows — Expo Go / Metro (ADMIN requis)
param(
  [int[]]$Ports = @(8081, 8082, 19000, 19001, 19002)
)

$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
  Write-Host 'ADMIN requis : clic droit PowerShell - Executer en tant qu''administrateur' -ForegroundColor Red
  exit 1
}

foreach ($port in $Ports) {
  $name = "INVORA Expo TCP $port"
  Remove-NetFirewallRule -DisplayName $name -ErrorAction SilentlyContinue
  New-NetFirewallRule -DisplayName $name -Direction Inbound -Protocol TCP -LocalPort $port -Action Allow -Profile Private, Public, Domain | Out-Null
  Write-Host "OK port $port" -ForegroundColor Green
}

$node = (Get-Command node -ErrorAction SilentlyContinue).Source
if ($node) {
  $nodeRule = 'INVORA Node.js (Expo Metro)'
  Remove-NetFirewallRule -DisplayName $nodeRule -ErrorAction SilentlyContinue
  New-NetFirewallRule -DisplayName $nodeRule -Direction Inbound -Program $node -Action Allow -Profile Private, Public, Domain | Out-Null
  Write-Host "OK Node.js : $node" -ForegroundColor Green
}

Write-Host ''
Write-Host 'Pare-feu OK. Lancez 2-DEMARRER-EXPO.cmd' -ForegroundColor Cyan
