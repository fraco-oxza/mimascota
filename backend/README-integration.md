# Tests de Integración - MiMascota API

Este directorio contiene los tests de integración completos para la API de MiMascota que se ejecutan contra el endpoint en producción `https://mimascota.oza.cl`.

## 🎯 Funcionalidades Testeadas

### 🔐 Autenticación y Registro

- ✅ Crear nuevo usuario (POST /api/v1/owner)
- ✅ Prevenir usuarios duplicados
- ✅ Autenticación con JWT (POST /api/v1/authorize)
- ✅ Validación de credenciales incorrectas

### 👤 Gestión de Perfil

- ✅ Obtener perfil de usuario (GET /api/v1/owner/profile)
- ✅ Actualizar perfil (PUT /api/v1/owner/profile)
- ✅ Validación de autorización

### 🐕 Gestión de Mascotas

- ✅ Crear nueva mascota (POST /api/v1/pet)
- ✅ Listar mascotas del usuario (GET /api/v1/pets)
- ✅ Obtener mascota específica (GET /api/v1/pet/:id)
- ✅ Eliminar mascota (DELETE /api/v1/pet/:id)
- ✅ Validación de campos requeridos

### 🏥 Historial Médico

- ✅ Crear registro médico (POST /api/v1/register)
- ✅ Obtener historial por mascota (GET /api/v1/registers/:petId)
- ✅ Obtener registro específico (GET /api/v1/register/:petId/:registerId)
- ✅ Validación de ownership

### 💬 Forum/Threads

- ✅ Crear thread (POST /api/v1/threads)
- ✅ Listar threads (GET /api/v1/threads)
- ✅ Filtrar por tipo (GET /api/v1/threads?type=consulta)
- ✅ Crear respuesta (POST /api/v1/threads/:id/responses)
- ✅ Obtener respuestas (GET /api/v1/threads/:id/responses)

### 🔒 Seguridad

- ✅ Validación de tokens JWT
- ✅ Protección de endpoints
- ✅ Manejo de tokens inválidos

## 🚀 Cómo Ejecutar

### Método 1: Script Automatizado (Recomendado)

```bash
./run-integration-tests.sh
```

### Método 2: NPM Commands

```bash
# Ejecutar una vez
npm run test:integration

# Ejecutar en modo watch
npm run test:integration:watch

# Ejecutar con coverage
npm run test:integration -- --coverage
```

### Método 3: Jest Directo

```bash
npx jest src/tests/integration.test.ts --verbose --testTimeout=30000
```

## 📋 Prerrequisitos

1. **Node.js** y **npm** instalados
2. **Dependencias** instaladas: `npm install`
3. **Conectividad** al endpoint: `https://mimascota.oza.cl`
4. **Supertest** para requests HTTP

## 🔧 Configuración

### Variables de Entorno (Opcional)

```bash
# .env
NODE_ENV=test
TEST_TIMEOUT=30000
```

### Configuración de Jest

El archivo `jest.integration.config.js` contiene la configuración específica para estos tests.

## 📊 Output Esperado

```
🚀 Iniciando tests de integración para MiMascota API
📍 Endpoint: https://mimascota.oza.cl

🔐 Autenticación y Registro
  ✓ POST /api/v1/owner - Debería crear un nuevo usuario
  ✓ POST /api/v1/owner - No debería permitir crear usuario duplicado
  ✓ POST /api/v1/authorize - Debería autenticar al usuario y retornar token
  ✓ POST /api/v1/authorize - No debería autenticar con credenciales incorrectas

👤 Gestión de Perfil
  ✓ GET /api/v1/owner/profile - Debería obtener el perfil del usuario
  ✓ PUT /api/v1/owner/profile - Debería actualizar el perfil del usuario
  ✓ GET /api/v1/owner/profile - No debería permitir acceso sin token

... y más tests ...

📊 RESUMEN DE TESTS DE INTEGRACIÓN:
=====================================
🔐 Autenticación y Registro: ✅
👤 Gestión de Perfil: ✅
🐕 Gestión de Mascotas: ✅
🏥 Historial Médico: ✅
💬 Forum/Threads: ✅
🗑️ Limpieza de Datos: ✅
🔒 Seguridad y Autorización: ✅
=====================================
✅ Todos los módulos funcionando correctamente
```

## 🛠️ Debugging

### Si los tests fallan:

1. **Verificar conectividad**:

   ```bash
   curl -I https://mimascota.oza.cl
   ```

2. **Revisar logs del servidor** en producción

3. **Verificar que la base de datos** esté funcionando

4. **Comprobar configuración CORS** del servidor

5. **Ejecutar tests específicos**:
   ```bash
   npm run test:integration -- --testNamePattern="Autenticación"
   ```

## 📁 Estructura de Archivos

```
backend/
├── src/tests/
│   ├── integration.test.ts      # Tests principales
│   └── setup.ts                 # Configuración de setup
├── jest.integration.config.js   # Configuración Jest
├── run-integration-tests.sh     # Script ejecutable
└── README-integration.md        # Esta documentación
```

## 🔄 Flujo de Tests

1. **Setup**: Configuración inicial y variables
2. **Registro**: Crear usuario de prueba
3. **Autenticación**: Obtener token JWT
4. **Tests CRUD**: Probar todas las funcionalidades
5. **Cleanup**: Limpiar datos de prueba
6. **Seguridad**: Validar protecciones

## 📈 Métricas

- **Cobertura completa** de endpoints públicos
- **Tests E2E** desde perspectiva del cliente
- **Validación de seguridad** y autorización
- **Cleanup automático** de datos de prueba

## 🤝 Contribuir

Para agregar nuevos tests:

1. Agregar el test en `integration.test.ts`
2. Seguir la estructura existente con describe/test
3. Usar datos únicos (timestamps) para evitar conflictos
4. Limpiar datos creados durante el test
5. Documentar el nuevo test en este README

---

**Endpoint:** `https://mimascota.oza.cl`  
**Herramienta:** Jest + Supertest  
**Cobertura:** API completa desde perspectiva externa
