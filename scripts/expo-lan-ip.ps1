# IP LAN correcte pour Expo Go — Wi-Fi box (pas l'adaptateur 192.168.137.x)
function Get-ExpoLanIp {
  $wifi = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object {
      $_.IPAddress -match '^192\.168\.' -and
      $_.IPAddress -notmatch '^192\.168\.137\.' -and
      $_.InterfaceAlias -match 'Wi-Fi|WLAN|Wireless'
    } |
    Select-Object -First 1 -ExpandProperty IPAddress

  if ($wifi) { return $wifi }

  return (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object {
      $_.IPAddress -match '^192\.168\.' -and
      $_.IPAddress -notmatch '^192\.168\.137\.'
    } |
    Select-Object -First 1 -ExpandProperty IPAddress)
}

# Appel direct : powershell -File expo-lan-ip.ps1
if ($MyInvocation.InvocationName -ne '.') {
  $result = Get-ExpoLanIp
  if ($result) { Write-Output $result }
}
