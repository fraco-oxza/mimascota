#!/bin/bash

# Script para ejecutar tests de integración de MiMascota API
# Uso: ./run-integration-tests.sh

echo "🚀 Iniciando Tests de Integración - MiMascota API"
echo "================================================="
echo "📍 Endpoint: https://mimascota.oza.cl"
echo "📅 Fecha: $(date)"
echo ""

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para logging
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Verificar que estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    error "No se encuentra package.json. Ejecute desde el directorio backend."
    exit 1
fi

# Verificar que las dependencias están instaladas
if [ ! -d "node_modules" ]; then
    log "Instalando dependencias..."
    npm install || {
        error "Falló la instalación de dependencias"
        exit 1
    }
fi

# Verificar conectividad al endpoint
log "Verificando conectividad al endpoint..."
if curl -s --head --request GET https://mimascota.oza.cl > /dev/null; then
    success "Endpoint disponible ✅"
else
    warning "Endpoint no responde, continuando con los tests..."
fi

echo ""
log "Ejecutando tests de integración..."
echo ""

# Ejecutar los tests con configuración específica
npm run test:integration

# Capturar el código de salida
EXIT_CODE=$?

echo ""
echo "================================================="

if [ $EXIT_CODE -eq 0 ]; then
    success "✅ Todos los tests de integración pasaron exitosamente!"
    echo ""
    echo "📊 Resumen:"
    echo "   • Autenticación y Registro"
    echo "   • Gestión de Perfil de Usuario"
    echo "   • CRUD de Mascotas"
    echo "   • Historial Médico"
    echo "   • Forum/Threads"
    echo "   • Seguridad y Autorización"
    echo ""
    echo "🎉 La API está funcionando correctamente en producción!"
else
    error "❌ Algunos tests fallaron. Revise los logs arriba."
    echo ""
    echo "💡 Consejos para debugging:"
    echo "   • Verifique que el endpoint esté disponible"
    echo "   • Revise los logs del servidor para errores"
    echo "   • Asegúrese de que la base de datos esté funcionando"
    echo "   • Verifique la configuración de CORS"
fi

echo ""
log "Tests completados en $(date)"
exit $EXIT_CODE
