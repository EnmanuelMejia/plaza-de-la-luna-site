# Plaza de la Luna - edge push (owner order 2026-10-21: fully edge-dynamic, real time).
# Runs on P920-HOST as the final action of the PDL refresh tasks. Reads the freshly
# generated publish copies and POSTs them to the edge ingest endpoint, which stores
# them in the PLAZA_DATA KV namespace; the public site serves them at request time,
# so new data is live seconds after generation - no deploy involved.
# Idempotent: the worker hash-checks and no-ops identical bytes.
# The shared secret is read from ingest-secret.txt (ACL-restricted) and is never logged.
param([ValidateSet('sargazo','local-info','both')][string]$Only = 'both')
$ErrorActionPreference = 'Stop'
$Base   = 'C:\Hana\plaza-de-la-luna'
$Assets = Join-Path $Base 'public\assets'
$Log    = Join-Path $Base 'push.log'
$Secret = [IO.File]::ReadAllText((Join-Path $Base 'ingest-secret.txt')).Trim()
$Url    = 'https://plazadelaluna.com/api/plaza/ingest'

function Log-Line([string]$msg) {
  $line = ('{0} {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $msg)
  Add-Content -Path $Log -Value $line -Encoding utf8
  Write-Output $line
}

function Push-One([string]$Name) {
  $path = Join-Path $Assets $Name
  if (-not (Test-Path $path)) { Log-Line "PUSH $Name SKIP file-missing"; return $false }
  $item    = Get-Item $path
  $content = [IO.File]::ReadAllText($path, [Text.Encoding]::UTF8)
  $bytes   = [Text.Encoding]::UTF8.GetBytes($content)
  $sha     = ([BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash($bytes))).Replace('-','').ToLower()
  $payload = @{ name = $Name; sha256 = $sha; content = $content } | ConvertTo-Json -Compress
  $headers = @{ 'X-Plaza-Ingest-Secret' = $Secret }
  for ($attempt = 1; $attempt -le 2; $attempt++) {
    try {
      $r = Invoke-RestMethod -Method Post -Uri $Url -Headers $headers -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($payload)) -TimeoutSec 30
      Log-Line ("PUSH {0} file_mtime={1} sha={2} ok={3} changed={4}" -f $Name, $item.LastWriteTime.ToString('yyyy-MM-dd HH:mm:ss'), $sha.Substring(0,12), $r.ok, $r.changed)
      return [bool]$r.ok
    } catch {
      Log-Line ("PUSH {0} attempt {1} FAILED: {2}" -f $Name, $attempt, $_.Exception.Message)
      if ($attempt -eq 1) { Start-Sleep -Seconds 10 }
    }
  }
  return $false
}

$okAll = $true
if ($Only -in 'sargazo','both')    { if (-not (Push-One 'sargazo-data.json')) { $okAll = $false } }
if ($Only -in 'local-info','both') { if (-not (Push-One 'local-info.json'))   { $okAll = $false } }
if ($okAll) { exit 0 } else { exit 1 }
