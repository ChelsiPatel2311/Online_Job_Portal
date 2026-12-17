# start-app.ps1 — one-shot launcher for the Online Job Portal
#
#   powershell -ExecutionPolicy Bypass -File .\start-app.ps1
#
# Idempotent and safe to re-run:
#   1. Starts MongoDB when nothing is listening on 27017
#   2. npm install in src\backend and src\frontend (offline-friendly)
#   3. Seeds the demo dataset (src\backend\scripts\seedDemoData.js)
#   4. Starts the backend on :5000 and the frontend on :3000 (detached)
#   5. Writes everything to logs\*.log and exits — processes keep running
$ErrorActionPreference = 'Continue'

$root    = $PSScriptRoot
$logs    = Join-Path $root 'logs'
$backend = Join-Path $root 'src\backend'
$frontend= Join-Path $root 'src\frontend'
$node    = 'C:\Program Files\nodejs\node.exe'
$npm     = 'C:\Program Files\nodejs\npm.cmd'
$mongoLog= Join-Path $logs 'launcher.log'

New-Item -ItemType Directory -Force -Path $logs | Out-Null
Set-Content -Path $mongoLog -Value "=== Launcher started $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') ===" -Encoding UTF8
function W($m) { "$(Get-Date -Format 'HH:mm:ss')  $m" | Add-Content -Path $mongoLog -Encoding UTF8 }

if (-not (Test-Path $node)) { W "FATAL: node.exe not found at $node"; exit 1 }
W "node: $(& $node -v)   npm: $(& $npm -v)"

# ── 1. MongoDB ───────────────────────────────────────────────────────────────
$mongoUp = $false
try { if (Get-NetTCPConnection -LocalPort 27017 -State Listen -ErrorAction SilentlyContinue) { $mongoUp = $true } } catch {}
if ($mongoUp) {
  W 'MongoDB already listening on 27017'
} else {
  W 'MongoDB not listening — starting it'
  $svc = Get-Service | Where-Object { $_.Name -match 'mongo' } | Select-Object -First 1
  if ($svc) {
    try { Start-Service $svc.Name; W "started Windows service '$($svc.Name)'" }
    catch { W "service start failed: $($_.Exception.Message)" }
  } else {
    $mongod = 'C:\Program Files\MongoDB\Server\8.3\bin\mongod.exe'
    if (Test-Path $mongod) {
      Start-Process -FilePath $mongod -ArgumentList '--dbpath','C:\Program Files\MongoDB\Server\8.3\data','--bind_ip','127.0.0.1','--port','27017' -WindowStyle Hidden
      W "started $mongod (no Windows service found)"
    } else { W 'FATAL: mongod.exe not found' }
  }
  Start-Sleep -Seconds 6
  $mongoUp = $false
  try { if (Get-NetTCPConnection -LocalPort 27017 -State Listen -ErrorAction SilentlyContinue) { $mongoUp = $true } } catch {}
  W "MongoDB listening: $mongoUp"
}

# ── 2. Dependencies ──────────────────────────────────────────────────────────
Push-Location $backend
& $npm install --prefer-offline --no-audit --no-fund *> (Join-Path $logs 'backend-install.log')
W "backend npm install exit=$LASTEXITCODE"
Pop-Location

Push-Location $frontend
& $npm install --prefer-offline --no-audit --no-fund *> (Join-Path $logs 'frontend-install.log')
W "frontend npm install exit=$LASTEXITCODE"
Pop-Location

# ── 3. Seed demo data ────────────────────────────────────────────────────────
if ($mongoUp) {
  Push-Location $backend
  & $node scripts\seedDemoData.js *> (Join-Path $logs 'seed.log')
  W "seed exit=$LASTEXITCODE"
  Pop-Location
} else { W 'SKIPPED seed — MongoDB is not running' }

# ── 4. Start backend (:5000) ─────────────────────────────────────────────────
function Test-PortListening($p) {
  try { return [bool](Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue) } catch { return $false }
}
# NOTE: dotenv never overrides an already-set env var, so PORT must NOT be set
# in this shell while starting the backend (it would win over .env's PORT=5000).
Remove-Item Env:PORT -ErrorAction SilentlyContinue

if (Test-PortListening 5000) {
  W 'backend already listening on 5000 — not starting another'
} else {
  $p = Start-Process -FilePath $node -ArgumentList 'server.js' -WorkingDirectory $backend `
        -RedirectStandardOutput (Join-Path $logs 'backend.out.log') `
        -RedirectStandardError  (Join-Path $logs 'backend.err.log') `
        -WindowStyle Hidden -PassThru
  W "backend started PID $($p.Id)"
}

# ── 5. Start frontend (:3000) ────────────────────────────────────────────────
$env:BROWSER = 'none'   # don't auto-open a browser tab
$env:PORT = '3000'       # CRA honours PORT

if (Test-PortListening 3000) {
  W 'frontend already listening on 3000 — not starting another'
} else {
  $p = Start-Process -FilePath $env:ComSpec -ArgumentList '/c','npm start' -WorkingDirectory $frontend `
        -RedirectStandardOutput (Join-Path $logs 'frontend.out.log') `
        -RedirectStandardError  (Join-Path $logs 'frontend.err.log') `
        -WindowStyle Hidden -PassThru
  W "frontend started PID $($p.Id)"
}

# ── 6. Quick health probe ────────────────────────────────────────────────────
Start-Sleep -Seconds 5
try {
  $h = Invoke-WebRequest -Uri 'http://localhost:5000/health' -UseBasicParsing -TimeoutSec 5
  W "health probe HTTP $($h.StatusCode): $($h.Content)"
} catch { W "health probe failed (backend still warming up): $($_.Exception.Message)" }

W "backend port 5000 listening: $(Test-PortListening 5000)"
W "frontend port 3000 listening: $(Test-PortListening 3000)"
W 'Launcher finished — servers keep running in the background.'
