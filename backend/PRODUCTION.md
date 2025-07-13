# MiMascota Backend - Scripts de Producción

## Scripts Disponibles

### Desarrollo
```bash
npm run dev          # Ejecuta el servidor en modo desarrollo con nodemon
```

### Producción
```bash
npm run build        # Compila TypeScript a JavaScript
npm run start        # Ejecuta el servidor desde archivos compilados
npm run prod         # Ejecuta build + start en un solo comando
```

### Otros
```bash
npm test             # Ejecuta las pruebas con cobertura
npm run generate-schema  # Genera esquemas de Drizzle
npm run reformat     # Formatea el código con Prettier
```

## Docker

### Desarrollo
```bash
# Usar docker-compose normal (usa Dockerfile.dev)
docker-compose up --build

# Solo el backend en modo desarrollo
docker build -f Dockerfile.dev -t mimascota-backend-dev .
docker run -p 5000:3000 mimascota-backend-dev
```

### Producción
```bash
# Usar docker-compose de producción optimizado
docker-compose -f docker-compose.prod.yaml up --build

# Solo el backend en modo producción
docker build -t mimascota-backend-prod .
docker run -p 5000:3000 mimascota-backend-prod
```

## Optimizaciones de Producción

### Dockerfile de Producción
- **Multi-stage build**: Reduce el tamaño de la imagen final
- **Dependencias de producción únicamente**: Solo instala las dependencias necesarias
- **Usuario no-root**: Mejora la seguridad
- **Health checks**: Monitoreo del estado de la aplicación
- **Límites de recursos**: Controla el uso de CPU y memoria

### Diferencias entre Desarrollo y Producción

| Aspecto | Desarrollo | Producción |
|---------|------------|------------|
| Dockerfile | `Dockerfile.dev` | `Dockerfile` |
| Dependencias | Todas (dev + prod) | Solo producción |
| Proceso | `nodemon` (auto-reload) | `node` (compilado) |
| Build | No necesario | TypeScript → JavaScript |
| Tamaño imagen | ~500MB | ~150MB |
| Restart policy | No | `unless-stopped` |
| Health checks | No | Sí |
| Resource limits | No | Sí |

### Variables de Entorno Requeridas

```bash
# Base de datos
DATABASE_URL=postgres://app:app@db:5432/app

# AWS S3 / MinIO
AWS_S3_ENDPOINT=http://minio:9000
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_S3_BUCKET=your_bucket_name
AWS_REGION=us-east-1
S3_BUCKET_NAME=mimascota-images

# MinIO
MINIO_ROOT_USER=your_minio_user
MINIO_ROOT_PASSWORD=your_minio_password

# Producción (opcional)
NODE_ENV=production
```

### Health Check

El endpoint `/health` está disponible para monitoreo:

```bash
curl http://localhost:5000/health
```

Respuesta:
```json
{
  "status": "ok",
  "timestamp": "2025-01-12T10:30:00.000Z",
  "uptime": 123.456,
  "environment": "production"
}
```

## Comandos Útiles

```bash
# Ver logs en tiempo real (producción)
docker-compose -f docker-compose.prod.yaml logs -f api

# Reiniciar solo el backend
docker-compose -f docker-compose.prod.yaml restart api

# Ver uso de recursos
docker stats

# Acceder al contenedor
docker-compose -f docker-compose.prod.yaml exec api sh
```
