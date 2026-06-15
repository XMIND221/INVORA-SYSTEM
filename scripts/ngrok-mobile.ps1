# INVORA — tunnel ngrok vers le serveur Vite (test sur téléphone)
# Usage: .\scripts\ngrok-mobile.ps1
#        .\scripts\ngrok-mobile.ps1 -Port 8081
#        .\scripts\ngrok-mobile.ps1 -Port 8081 -Random

param(
  [int]$Port = 8080,
  [string]$Domain = $env:NGROK_DOMAIN,
  [switch]$Random
)

$ngrok = Get-Command ngrok -ErrorAction SilentlyContinue
if (-not $ngrok) {
  Write-Host 'ngrok introuvable. Installez-le: https://ngrok.com/download' -ForegroundColor Red
  exit 1
}

if ($Random) {
  $Domain = ''
}

function Get-NgrokTunnels {
  try {
    $resp = Invoke-RestMethod -Uri 'http://127.0.0.1:4040/api/tunnels' -TimeoutSec 2 -ErrorAction Stop
    return @($resp.tunnels)
  } catch {
    return @()
  }
}

function Show-ActiveTunnels([int]$ExpectedPort) {
  $tunnels = Get-NgrokTunnels
  if ($tunnels.Count -eq 0) {
    return $false
  }
  Write-Host ''
  Write-Host 'Tunnels ngrok deja actifs:' -ForegroundColor Green
  $portOk = $false
  foreach ($t in $tunnels) {
    $addr = $t.config.addr
    Write-Host ('  {0} -> {1}' -f $t.public_url, $addr) -ForegroundColor Green
    if ($addr -match ":$ExpectedPort`$") {
      $portOk = $true
    }
  }
  Write-Host ''
  if ($portOk) {
    Write-Host 'Port OK: le tunnel pointe deja vers ce port. Utilisez l URL https sur le telephone.' -ForegroundColor Cyan
  } else {
    Write-Host ('ATTENTION: le tunnel actif ne pointe pas vers le port {0}.' -f $ExpectedPort) -ForegroundColor Yellow
    Write-Host 'Arretez ngrok (Ctrl+C dans l autre terminal) puis relancez, ou alignez npm run dev sur le port du tunnel.' -ForegroundColor Yellow
  }
  return $true
}

Write-Host ''
Write-Host 'INVORA — tunnel mobile' -ForegroundColor Cyan
Write-Host '1. Terminal separe: npm run dev' -ForegroundColor Yellow
Write-Host ('2. Port Vite cible: {0}' -f $Port) -ForegroundColor Yellow
Write-Host ''
Write-Host 'Sur le telephone: URL https://....ngrok-free.dev' -ForegroundColor Green
Write-Host 'Supabase Auth: Dashboard, section Authentication, URL Configuration' -ForegroundColor Green
Write-Host 'Guide: NGROK_MOBILE.md' -ForegroundColor Green
Write-Host ''

$tunnels = Get-NgrokTunnels
if ($Domain) {
  $match = $tunnels | Where-Object { $_.public_url -match [regex]::Escape($Domain) }
  if ($match) {
    Write-Host ('Domaine deja en ligne: https://{0}' -f $Domain) -ForegroundColor Green
    Show-ActiveTunnels -ExpectedPort $Port | Out-Null
    exit 0
  }
}

if (-not $Domain -and (Show-ActiveTunnels -ExpectedPort $Port)) {
  $reuse = Read-Host 'Un tunnel tourne deja. Relancer quand meme ? (o/N)'
  if ($reuse -notmatch '^[oOyY]') {
    exit 0
  }
}

Write-Host 'Demarrage ngrok...' -ForegroundColor Cyan
if ($Domain) {
  Write-Host ('Domaine fixe: {0}' -f $Domain) -ForegroundColor Cyan
  & ngrok http $Port --domain=$Domain --host-header=rewrite
  if ($LASTEXITCODE -ne 0) {
    Write-Host ''
    Write-Host 'ERR_NGROK_334: ce domaine est deja utilise ailleurs.' -ForegroundColor Yellow
    Write-Host ('Utilisez directement: https://{0}' -f $Domain) -ForegroundColor Green
    Write-Host 'Ou: fermez l autre fenetre ngrok, ou lancez npm run tunnel:random' -ForegroundColor Yellow
    Show-ActiveTunnels -ExpectedPort $Port | Out-Null
    exit 1
  }
} else {
  & ngrok http $Port --host-header=rewrite
}
