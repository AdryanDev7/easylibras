# Roda os testes automaticos.
#
#   powershell -ExecutionPolicy Bypass -File scripts\testar.ps1

$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)
& .\.venv\Scripts\python.exe -m pytest
