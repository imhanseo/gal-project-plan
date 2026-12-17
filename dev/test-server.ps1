# Local test server for Jigeum Jeju AI recommendation test.
# - Serves the project folder at http://127.0.0.1:PORT/ (this computer only)
# - POST /recommend : writes the request to .ai-test/queue/req-<id>.json,
#   then waits for .ai-test/queue/res-<id>.json (written by the helper agent) and returns it.
# Stop: close this process, or press Ctrl+C.
param([int]$Port = 8787, [int]$WaitSeconds = 150)
$ErrorActionPreference = 'Stop'
$RootDir = Split-Path -Parent $PSScriptRoot
$QueueDir = Join-Path $RootDir '.ai-test\queue'
New-Item -ItemType Directory -Force $QueueDir | Out-Null
$utf8 = New-Object System.Text.UTF8Encoding $false
$types = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.json'='application/json; charset=utf-8'; '.md'='text/plain; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.svg'='image/svg+xml'; '.png'='image/png'; '.ico'='image/x-icon' }

function Send-Bytes($ctx, [int]$code, [byte[]]$bytes, [string]$type) {
  $ctx.Response.StatusCode = $code
  $ctx.Response.ContentType = $type
  $ctx.Response.Headers['Cache-Control'] = 'no-store'
  $ctx.Response.ContentLength64 = $bytes.Length
  $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  $ctx.Response.OutputStream.Close()
}
function Send-Json($ctx, [int]$code, [string]$json) { Send-Bytes $ctx $code ($utf8.GetBytes($json)) 'application/json; charset=utf-8' }

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://127.0.0.1:$Port/")
$listener.Start()
Write-Host "listening http://127.0.0.1:$Port/  (root: $RootDir)"

while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  try {
    $req = $ctx.Request
    $path = [Uri]::UnescapeDataString($req.Url.AbsolutePath)
    if ($req.HttpMethod -eq 'POST' -and $path -eq '/recommend') {
      $origin = $req.Headers['Origin']
      if ($origin -and $origin -ne "http://127.0.0.1:$Port" -and $origin -ne "http://localhost:$Port") { Send-Json $ctx 403 '{"error":"forbidden origin"}'; continue }
      if ($req.ContentLength64 -gt 300000) { Send-Json $ctx 413 '{"error":"request too large"}'; continue }
      $reader = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
      $body = $reader.ReadToEnd()
      try { $null = $body | ConvertFrom-Json } catch { Send-Json $ctx 400 '{"error":"bad json"}'; continue }
      $id = [DateTime]::Now.Ticks.ToString()
      $reqFile = Join-Path $QueueDir "req-$id.json"
      $resFile = Join-Path $QueueDir "res-$id.json"
      [System.IO.File]::WriteAllText($reqFile, $body, $utf8)
      Write-Host ("[{0}] request {1} queued" -f (Get-Date -Format HH:mm:ss), $id)
      $deadline = (Get-Date).AddSeconds($WaitSeconds)
      while (-not (Test-Path $resFile) -and (Get-Date) -lt $deadline) { Start-Sleep -Milliseconds 300 }
      if (Test-Path $resFile) {
        Start-Sleep -Milliseconds 150
        $answer = [System.IO.File]::ReadAllText($resFile, $utf8)
        Remove-Item $resFile -ErrorAction SilentlyContinue
        Write-Host ("[{0}] request {1} answered" -f (Get-Date -Format HH:mm:ss), $id)
        Send-Json $ctx 200 $answer
      } else {
        Remove-Item $reqFile -ErrorAction SilentlyContinue
        Write-Host ("[{0}] request {1} timed out" -f (Get-Date -Format HH:mm:ss), $id)
        Send-Json $ctx 504 '{"error":"helper agent did not answer in time"}'
      }
      continue
    }
    if ($req.HttpMethod -ne 'GET') { Send-Json $ctx 405 '{"error":"method not allowed"}'; continue }
    if ($path -eq '/') { $path = '/index.html' }
    $segments = $path.Split('/') | Where-Object { $_ -ne '' }
    if ($segments | Where-Object { $_.StartsWith('.') -or $_ -eq '..' }) { Send-Json $ctx 404 '{"error":"not found"}'; continue }
    $full = [System.IO.Path]::GetFullPath((Join-Path $RootDir ($segments -join '\')))
    if (-not $full.StartsWith($RootDir) -or -not (Test-Path $full -PathType Leaf)) { Send-Json $ctx 404 '{"error":"not found"}'; continue }
    $ext = [System.IO.Path]::GetExtension($full).ToLower()
    $type = $types[$ext]; if (-not $type) { $type = 'application/octet-stream' }
    Send-Bytes $ctx 200 ([System.IO.File]::ReadAllBytes($full)) $type
  } catch {
    Write-Host ("error: " + $_.Exception.Message)
    try { Send-Json $ctx 500 '{"error":"server error"}' } catch {}
  }
}
