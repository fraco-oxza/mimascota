# Endpoints de Imágenes

## POST /api/v1/images
Sube una imagen al servidor.

### Autenticación
Requiere token de autenticación en el header `Authorization: Bearer <token>`

### Parámetros
- `image` (file): Archivo de imagen (PNG, JPG, JPEG, GIF, WEBP)
- Tamaño máximo: 10MB

### Respuesta exitosa (201)
```json
{
  "success": true,
  "imageId": "uuid-de-la-imagen",
  "id": 123
}
```

### Ejemplo con curl
```bash
curl -X POST \
  -H "Authorization: Bearer tu-token-aqui" \
  -F "image=@/ruta/a/tu/imagen.jpg" \
  http://localhost:5000/api/v1/images
```

---

## GET /api/v1/images/:imageId
Obtiene una imagen por su ID.

### Parámetros
- `imageId` (string): ID único de la imagen

### Respuesta exitosa (200)
Retorna la imagen con el Content-Type apropiado y headers de cache.

### Ejemplo con curl
```bash
curl http://localhost:5000/api/v1/images/uuid-de-la-imagen
```

---

## GET /api/v1/images/:imageId/metadata
Obtiene los metadatos de una imagen.

### Parámetros
- `imageId` (string): ID único de la imagen

### Respuesta exitosa (200)
```json
{
  "id": 123,
  "originalName": "mi-imagen.jpg",
  "mimeType": "image/jpeg",
  "size": 1024000,
  "createdAt": "2025-07-09T12:00:00.000Z"
}
```

### Ejemplo con curl
```bash
curl http://localhost:5000/api/v1/images/uuid-de-la-imagen/metadata
```

---

## Variables de entorno necesarias

Para usar estos endpoints, necesitas configurar las siguientes variables de entorno:

```env
# AWS S3 Configuration
AWS_ACCESS_KEY_ID=tu-access-key-id
AWS_SECRET_ACCESS_KEY=tu-secret-access-key
AWS_REGION=us-east-1
S3_BUCKET_NAME=nombre-de-tu-bucket
```

---

## Códigos de error comunes

- `400`: Archivo no proporcionado o ID de imagen requerido
- `401`: Usuario no autenticado (solo para upload)
- `404`: Imagen no encontrada
- `500`: Error interno del servidor

---

## Notas importantes

1. **Seguridad**: Solo el endpoint de subida requiere autenticación. Los endpoints de descarga son públicos.
2. **Formatos soportados**: PNG, JPG, JPEG, GIF, WEBP
3. **Tamaño máximo**: 10MB por imagen
4. **Cache**: Las imágenes se sirven con headers de cache para optimizar la carga
5. **Almacenamiento**: Las imágenes se almacenan en Amazon S3
6. **ID único**: Cada imagen recibe un UUID único que se usa para acceder a ella
