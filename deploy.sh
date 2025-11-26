#!/bin/bash

echo "🚀 Iniciando proceso de despliegue..."

# 1. Build del frontend
echo "📦 Construyendo frontend..."
cd frontend-finanzas
npm run build
cd ..

# 2. Instalar dependencias de Firebase Functions
echo "📦 Instalando dependencias de Firebase Functions..."
cd backend-finanzas/functions
npm install
cd ../..

# 3. Desplegar a Firebase
echo "🚀 Desplegando a Firebase..."
firebase deploy

echo "✅ Despliegue completado!"
