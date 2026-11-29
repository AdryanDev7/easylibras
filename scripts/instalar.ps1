# Cria o ambiente virtual (.venv) e instala as dependencias.
#
#   powershell -ExecutionPolicy Bypass -File scripts\instalar.ps1
#
# O MediaPipe so funciona com Python 3.10, 3.11 ou 3.12.

$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)

$versao = $null
foreach ($v in @("3.12", "3.11", "3.10")) {
    try {
        & py "-$v" --version *> $null
        if ($LASTEXITCODE -eq 0) { $versao = $v; break }
    } catch { }
}
if (-not $versao) {
    Write-Host "Nao achei Python 3.10, 3.11 ou 3.12. Instale um deles (o MediaPipe nao suporta 3.13+)." -ForegroundColor Red
    exit 1
}

if (-not (Test-Path ".venv\Scripts\python.exe")) {
    Write-Host "Criando .venv com Python $versao..."
    & py "-$versao" -m venv .venv
}

& .\.venv\Scripts\python.exe -m pip install --upgrade pip
& .\.venv\Scripts\python.exe -m pip install -r requirements.txt

# Front-end (React + Vite): precisa do Node.js 18+ para gerar frontend\dist,
# que e o que a API serve em http://localhost:8000
if (Get-Command npm -ErrorAction SilentlyContinue) {
    Write-Host "Instalando e compilando o front-end..."
    Push-Location frontend
    npm install
    npm run build
    Pop-Location
} else {
    Write-Host "Node.js nao encontrado: instale o Node 18+ (https://nodejs.org) e rode de novo, senao a pagina nao abre." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Pronto. Para abrir o EasyLibras:" -ForegroundColor Green
Write-Host "  powershell -ExecutionPolicy Bypass -File scripts\iniciar.ps1"
