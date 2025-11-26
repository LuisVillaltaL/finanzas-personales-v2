# Script de despliegue para Windows PowerShell
Write-Host "🚀 Iniciando proceso de despliegue..." -ForegroundColor Cyan

# 1. Build del frontend
Write-Host "`n📦 Construyendo frontend..." -ForegroundColor Yellow
Set-Location frontend-finanzas
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error al construir el frontend" -ForegroundColor Red
    Set-Location ..
    exit 1
}
Set-Location ..

# 2. Instalar dependencias de Firebase Functions
Write-Host "`n📦 Instalando dependencias de Firebase Functions..." -ForegroundColor Yellow
Set-Location backend-finanzas/functions
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error al instalar dependencias" -ForegroundColor Red
    Set-Location ../..
    exit 1
}
Set-Location ../..

# 3. Desplegar a Firebase
Write-Host "`n🚀 Desplegando a Firebase..." -ForegroundColor Yellow
firebase deploy
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error al desplegar" -ForegroundColor Red
    exit 1
}

Write-Host "`n✅ Despliegue completado!" -ForegroundColor Green





