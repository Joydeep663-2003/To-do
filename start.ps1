# Lobby chat app - one-shot setup and start (Windows PowerShell)
# Usage:
#   cd "c:\Users\joyde\OneDrive\Desktop\Todo"
#   powershell -ExecutionPolicy Bypass -File .\start.ps1

$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot

Write-Host ""
Write-Host "=== Lobby Chat - setup and start ===" -ForegroundColor Cyan
Write-Host ""

# Node version check (Strapi 4 needs Node 18-20)
$nodeVer = (node -v) -replace "v", ""
$major = [int]($nodeVer.Split(".")[0])
if ($major -gt 20) {
  Write-Host "WARNING: Node $nodeVer detected. Strapi 4 needs Node 18-20." -ForegroundColor Yellow
  Write-Host "Install Node 20 LTS from https://nodejs.org/ then re-run this script." -ForegroundColor Yellow
  Write-Host "Continuing anyway - Strapi may fail." -ForegroundColor Yellow
  Write-Host ""
}

function Ensure-EnvFile($example, $target) {
  if (-not (Test-Path $target)) {
    Copy-Item $example $target
    Write-Host "  Created $(Split-Path $target -Leaf)" -ForegroundColor DarkGray
  }
}

function Ensure-NpmInstall($dir) {
  Push-Location $dir
  if (-not (Test-Path "node_modules")) {
    Write-Host "  npm install in $(Split-Path $dir -Leaf)..." -ForegroundColor DarkGray
    npm install 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "npm install failed in $dir" }
  }
  Pop-Location
}

# --- env files ---
Write-Host "[1/4] Environment files" -ForegroundColor Green
Ensure-EnvFile "$Root\socket-server\.env.example" "$Root\socket-server\.env"
Ensure-EnvFile "$Root\frontend\.env.local.example" "$Root\frontend\.env.local"
if (-not (Test-Path "$Root\backend\.env")) {
  node "$Root\scripts\generate-env.js" --write
} else {
  Write-Host "  backend/.env already exists (skipped)" -ForegroundColor DarkGray
}

# --- dependencies ---
Write-Host "[2/4] Installing dependencies (skip if already installed)" -ForegroundColor Green
Ensure-NpmInstall "$Root\socket-server"
Ensure-NpmInstall "$Root\frontend"

Push-Location "$Root\backend"
if (-not (Test-Path "node_modules")) {
  Write-Host "  npm install in backend (may take several minutes)..." -ForegroundColor DarkGray
  npm install
  if ($LASTEXITCODE -ne 0) { throw "backend npm install failed" }
}
if (-not (Test-Path "node_modules\ajv\dist\core.js")) {
  Write-Host "  Installing ajv fix for Node 22..." -ForegroundColor DarkGray
  npm install ajv@8.17.1 --save-dev 2>&1 | Out-Null
}
if (-not (Test-Path "node_modules\react\package.json")) {
  Write-Host "  Installing React (required by Strapi admin)..." -ForegroundColor DarkGray
  npm install react@18.3.1 react-dom@18.3.1 react-router-dom@5.3.4 styled-components@5.3.11 2>&1 | Out-Null
}
Pop-Location

# --- start services ---
Write-Host "[3/4] Starting services in new windows" -ForegroundColor Green
Write-Host "[4/4] Open http://localhost:3000 when all three are up" -ForegroundColor Green
Write-Host ""

Start-Process powershell -ArgumentList @(
  "-NoExit", "-Command",
  "cd '$Root\socket-server'; Write-Host 'Socket server :3001' -ForegroundColor Cyan; npm run dev"
)

Start-Sleep -Seconds 2

Start-Process powershell -ArgumentList @(
  "-NoExit", "-Command",
  "cd '$Root\backend'; Write-Host 'Strapi API :1337' -ForegroundColor Cyan; npm run develop"
)

Start-Sleep -Seconds 2

Start-Process powershell -ArgumentList @(
  "-NoExit", "-Command",
  "cd '$Root\frontend'; Write-Host 'Next.js app :3000' -ForegroundColor Cyan; npm run dev"
)

Write-Host "Done. Three PowerShell windows should be open." -ForegroundColor Cyan
Write-Host ""
Write-Host "  Chat UI      -> http://localhost:3000" -ForegroundColor White
Write-Host "  Strapi API   -> http://localhost:1337" -ForegroundColor White
Write-Host "  Strapi admin -> http://localhost:1337/admin (first run: create admin)" -ForegroundColor White
Write-Host "  Socket       -> http://localhost:3001" -ForegroundColor White
Write-Host ""
