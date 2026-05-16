# Run from Todo folder: powershell -ExecutionPolicy Bypass -File .\fix-strapi.ps1
$ErrorActionPreference = "Stop"
$backend = Join-Path $PSScriptRoot "backend"
if (-not (Test-Path $backend)) { $backend = "c:\Users\joyde\OneDrive\Desktop\Todo\backend" }

Write-Host "Fixing Strapi dependencies in: $backend" -ForegroundColor Cyan
Set-Location $backend

$nodeVer = (node -v) -replace "v", ""
$major = [int]($nodeVer.Split(".")[0])
if ($major -gt 20) {
  Write-Host ""
  Write-Host "WARNING: You are on Node $nodeVer. Strapi needs Node 20." -ForegroundColor Red
  Write-Host "Install Node 20 LTS from https://nodejs.org/ then run this script again." -ForegroundColor Yellow
  Write-Host ""
}

Write-Host "Installing React packages (this stops the Y/n loop)..." -ForegroundColor Green
npm install react@18.3.1 react-dom@18.3.1 react-router-dom@5.3.4 styled-components@5.3.11 --save
npm install ajv@8.17.1 --save-dev

if (Test-Path ".\node_modules\react\package.json") {
  Write-Host "OK: react is installed." -ForegroundColor Green
} else {
  Write-Host "FAILED: react still missing. Switch to Node 20 and run again." -ForegroundColor Red
  exit 1
}

Write-Host ""
Write-Host "Starting Strapi (should NOT ask Y/n now)..." -ForegroundColor Cyan
npm run develop
