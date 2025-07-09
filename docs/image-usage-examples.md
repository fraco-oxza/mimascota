# Ejemplo de uso de los endpoints de imágenes

## Frontend (React Native/Expo)

### 1. Subir una imagen desde el frontend

```typescript
import * as ImagePicker from 'expo-image-picker';

const uploadImage = async () => {
  try {
    // Seleccionar imagen
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const imageUri = result.assets[0].uri;
      
      // Crear FormData
      const formData = new FormData();
      formData.append('image', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'pet-photo.jpg',
      } as any);

      // Subir imagen
      const response = await fetch('http://localhost:5000/api/v1/images', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${userToken}`,
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      const data = await response.json();
      
      if (response.ok) {
        console.log('Imagen subida exitosamente:', data.imageId);
        return data.imageId;
      } else {
        throw new Error(data.error);
      }
    }
  } catch (error) {
    console.error('Error subiendo imagen:', error);
    throw error;
  }
};
```

### 2. Mostrar una imagen en el frontend

```typescript
import { Image } from 'react-native';

const PetImage = ({ imageId }: { imageId: string }) => {
  const imageUrl = `http://localhost:5000/api/v1/images/${imageId}`;
  
  return (
    <Image
      source={{ uri: imageUrl }}
      style={{ width: 200, height: 200 }}
      resizeMode="cover"
    />
  );
};
```

### 3. Usar con el registro de mascotas

```typescript
const registerPet = async (petData: any, imageUri?: string) => {
  try {
    let photoUrl = '';
    
    // Si hay imagen, subirla primero
    if (imageUri) {
      const formData = new FormData();
      formData.append('image', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'pet-photo.jpg',
      } as any);

      const imageResponse = await fetch('http://localhost:5000/api/v1/images', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${userToken}`,
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      if (imageResponse.ok) {
        const imageData = await imageResponse.json();
        photoUrl = `http://localhost:5000/api/v1/images/${imageData.imageId}`;
      }
    }

    // Registrar mascota con la URL de la imagen
    const petResponse = await fetch('http://localhost:5000/api/v1/pet', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${userToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...petData,
        photoUrl: photoUrl,
      }),
    });

    return await petResponse.json();
  } catch (error) {
    console.error('Error registrando mascota:', error);
    throw error;
  }
};
```

## Backend - Integración con otros endpoints

### Modificar el endpoint de mascotas para usar las imágenes

```typescript
// En el controlador de mascotas, ahora puedes referenciar imágenes:
const createPet = async (req: Request, res: Response) => {
  const { photoUrl, ...petData } = req.body;
  
  // Si photoUrl es un imageId local, convertirlo a URL completa
  let finalPhotoUrl = photoUrl;
  if (photoUrl && !photoUrl.startsWith('http')) {
    finalPhotoUrl = `${process.env.BASE_URL}/api/v1/images/${photoUrl}`;
  }
  
  // Crear mascota con la URL de imagen
  const petId = await req.app.locals.petService.createPet({
    ...petData,
    photoUrl: finalPhotoUrl,
  });
  
  res.json({ petId });
};
```

## Web Frontend (React)

### Componente para subir imágenes

```tsx
import React, { useState } from 'react';

const ImageUploader = ({ onImageUploaded }: { onImageUploaded: (imageId: string) => void }) => {
  const [uploading, setUploading] = useState(false);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('/api/v1/images', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: formData,
      });

      const data = await response.json();
      if (response.ok) {
        onImageUploaded(data.imageId);
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('Error uploading image:', error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <input 
        type="file" 
        accept="image/*" 
        onChange={handleFileSelect}
        disabled={uploading}
      />
      {uploading && <p>Subiendo imagen...</p>}
    </div>
  );
};
```

## Configuración del bucket S3

1. Crear un bucket en AWS S3
2. Configurar las políticas de acceso:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::tu-bucket-name/*"
    }
  ]
}
```

3. Configurar CORS si es necesario:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": []
  }
]
```

## Variables de entorno requeridas

```env
# En el archivo .env del backend
AWS_ACCESS_KEY_ID=tu-access-key-id
AWS_SECRET_ACCESS_KEY=tu-secret-access-key
AWS_REGION=us-east-1
S3_BUCKET_NAME=mimascota-images
BASE_URL=http://localhost:5000
```
