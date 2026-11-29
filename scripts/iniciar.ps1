# Sobe a API + front-end e abre o navegador em http://localhost:8000
#
#   powershell -ExecutionPolicy Bypass -File scripts\iniciar.ps1
#
# Para parar: Ctrl + C neste terminal.

$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)

if (-not (Test-Path ".venv\Scripts\python.exe")) {
    Write-Host "Ambiente nao encontrado. Rode antes: scripts\instalar.ps1" -ForegroundColor Yellow
    exit 1
}

if (-not (Test-Path "frontend\dist\index.html")) {
    Write-Host "Front-end nao compilado. Rode: cd frontend; npm install; npm run build" -ForegroundColor Yellow
}

# abre o navegador alguns segundos depois, quando a API ja estiver no ar
Start-Job { Start-Sleep -Seconds 4; Start-Process "http://localhost:8000" } | Out-Null

& .\.venv\Scripts\python.exe -m uvicorn backend_api.app:app --host 127.0.0.1 --port 8000
