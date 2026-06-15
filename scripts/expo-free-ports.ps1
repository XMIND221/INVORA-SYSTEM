# Libere les ports Metro Expo (node uniquement)
param([int[]]$Ports = @(8081, 8082))

foreach ($port in $Ports) {
  $conns = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
  foreach ($c in $conns) {
    $processId = $c.OwningProcess
    $proc = Get-Process -Id $processId -ErrorAction SilentlyContinue
    if (-not $proc) { continue }
    if ($proc.ProcessName -notmatch '^(node|Code|cursor)$') {
      Write-Host "Port $port : ignore $($proc.ProcessName) (PID $processId)"
      continue
    }
    Write-Host "Arret $($proc.ProcessName) PID $processId sur port $port"
    Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
  }
}
