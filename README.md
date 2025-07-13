# MiMascota 🐾

**MiMascota** es una aplicación full-stack diseñada para ayudar a los dueños de mascotas a gestionar todos los aspectos de la vida de sus compañeros animales. Desde el seguimiento de la salud y la alimentación hasta la participación en una comunidad de amantes de las mascotas, MiMascota es tu asistente digital todo en uno.

El proyecto está construido con un backend robusto en Node.js y un frontend móvil moderno con React Native (Expo).

## ✨ Funcionalidades Principales

- **👤 Gestión de Usuarios**:
  - Registro y autenticación de usuarios mediante JWT.
  - Perfil de usuario personalizable (nombre, email, contraseña).

- **🐶 Gestión de Mascotas**:
  - Registro de múltiples mascotas por usuario.
  - Perfil detallado para cada mascota: nombre, tipo, raza, peso, fecha de nacimiento, número de chip y foto.
  - Visualización y eliminación de mascotas.

- **🖼️ Sistema de Imágenes Avanzado**:
  - Subida de imágenes para las mascotas.
  - **Conversión automática a WebP** y redimensionamiento a 128x128 para optimizar el rendimiento y el almacenamiento.
  - Almacenamiento seguro en AWS S3 (o Minio para desarrollo local).
  - Migración automática de imágenes antiguas al iniciar el servidor.

- **🩺 Historial de Salud y Actividades**:
  - **Acciones Rápidas**: Registra fácilmente eventos como alimentación, paseos, baños, salud y necesidades fisiológicas.
  - **Historial Completo**: Visualiza un registro cronológico de todas las actividades de tu mascota, con filtros por tipo y fecha.
  - **Próximos Eventos**: Agenda y visualiza eventos futuros como visitas al veterinario o entrenamientos.

- **💬 Foro Comunitario**:
  - Creación de hilos de discusión sobre diversos temas (Ayuda, Adopción, Salud, etc.).
  - Posibilidad de comentar en los hilos de otros usuarios.
  - Sistema de "Me gusta" para los hilos.

## 🛠️ Tech Stack

<details>
<summary><strong>Backend</strong></summary>

- **Lenguaje**: TypeScript
- **Framework**: Node.js con Express.js
- **Base de Datos**: PostgreSQL
- **ORM**: Drizzle ORM
- **Autenticación**: JWT (JSON Web Tokens)
- **Manejo de Imágenes**: Sharp (para conversión a WebP)
- **Almacenamiento de Archivos**: AWS S3 (con Minio para desarrollo local)
- **Contenerización**: Docker y Docker Compose
- **Testing**: Jest y Supertest

</details>

<details>
<summary><strong>Frontend</strong></summary>

- **Framework**: React Native con Expo
- **Lenguaje**: TypeScript
- **Navegación**: Expo Router
- **Validación de Formularios**: Zod
- **UI/UX**: Componentes personalizados, `lucide-react-native` para iconos.
- **Testing**: Jest con React Native Testing Library

</details>

## 🚀 Cómo Empezar

### 📱 Para Usuarios (Recomendado)

La forma más fácil de probar MiMascota es instalando la aplicación directamente en tu dispositivo Android. Esta versión ya está conectada a nuestro servidor de producción, ¡así que no necesitas configurar nada más!

1.  **Haz clic en el enlace de abajo para ir a la página de Releases:**

    [**➡️ Descargar la última versión desde GitHub Releases**](https://github.com/fraco-oxza/mimascota/releases)

2.  **Descarga el archivo `.apk`** de la última versión.

3.  **Instala el archivo APK en tu dispositivo Android.** Es posible que necesites habilitar la instalación de aplicaciones de "fuentes desconocidas" en la configuración de tu teléfono.

### 💻 Para Desarrolladores (Configuración Local)

Si quieres contribuir al proyecto, necesitarás configurar el entorno de desarrollo local. Este proyecto está completamente dockerizado para facilitar el proceso.

<details>
<summary><strong>Haz clic aquí para ver las instrucciones de configuración local</strong></summary>

#### Prerrequisitos

- [Docker](https://www.docker.com/get-started) y [Docker Compose](https://docs.docker.com/compose/install/)
- [Node.js](https://nodejs.org/) (v18 o superior)
- Un editor de código como [VS Code](https://code.visualstudio.com/)

#### Instalación y Ejecución

1.  **Clona el repositorio:**
    ```bash
    git clone https://github.com/TU_USUARIO/TU_REPOSITORIO.git
    cd mimascota
    ```

2.  **Configura las variables de entorno:**
    Crea un archivo `.env` en la raíz del proyecto. Puedes copiar el contenido de `backend/.env.example` y añadir las credenciales de Minio.

    ```bash
    # Copia el contenido del archivo de ejemplo al nuevo .env
    cat backend/.env.example > .env
    
    # Añade las credenciales de Minio al final del archivo .env
    echo "MINIO_ROOT_USER=minioadmin" >> .env
    echo "MINIO_ROOT_PASSWORD=minioadmin" >> .env
    ```

    Asegúrate de que tu archivo `.env` final se vea así (puedes cambiar los valores, especialmente `JWT_SECRET_KEY`):

    ```env
    # Database (manejada por Docker Compose)
    DATABASE_URL=postgres://app:app@db:5432/app
    
    # JWT Secret (¡cámbialo por una clave segura!)
    JWT_SECRET_KEY=your-super-secret-key-here-12345
    
    # AWS S3 Configuration (para conectar con Minio localmente)
    AWS_ACCESS_KEY_ID=minioadmin
    AWS_SECRET_ACCESS_KEY=minioadmin
    AWS_REGION=us-east-1
    S3_BUCKET_NAME=mimascota-images
    
    # Minio Credentials (deben coincidir con los de AWS para el entorno local)
    MINIO_ROOT_USER=minioadmin
    MINIO_ROOT_PASSWORD=minioadmin
    ```

3.  **Levanta los servicios con Docker Compose:**
    Este comando construirá las imágenes y levantará los contenedores para el backend, la base de datos y el servidor de archivos Minio.
    ```bash
    docker-compose up --build -d
    ```
    
4.  **Configura el frontend para el entorno local:**
    - Abre el archivo `frontend/lib/api.ts`.
    - Cambia la constante `API_URL` para que apunte a tu servidor local:
      ```typescript
      // frontend/lib/api.ts
      const API_URL = 'http://localhost:5000'; // Cambiar de la URL de producción a esta
      ```

5.  **Instala las dependencias y ejecuta el frontend:**
    ```bash
    cd frontend
    npm install
    npm start
    ```
    Sigue las instrucciones en la terminal para abrir la aplicación en tu dispositivo móvil (escaneando el código QR con la app Expo Go) o en un emulador.

¡Y listo! Ya tienes el entorno completo funcionando localmente.

-   **API Backend**: `http://localhost:5000`
-   **Consola de Minio** (para ver las imágenes subidas): `http://localhost:9001` (usa las credenciales de Minio del `.env`).

</details>

## 📖 Variables de Entorno

| Variable              | Descripción                                                                                               | Ejemplo                               |
| --------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `DATABASE_URL`        | URL de conexión a la base de datos PostgreSQL.                                                            | `postgres://app:app@db:5432/app`      |
| `JWT_SECRET_KEY`      | Clave secreta para firmar los tokens JWT. **Debe ser segura en producción.**                              | `una-clave-muy-secreta-y-larga`       |
| `AWS_ACCESS_KEY_ID`   | ID de la clave de acceso para S3/Minio.                                                                   | `minioadmin`                          |
| `AWS_SECRET_ACCESS_KEY` | Clave de acceso secreta para S3/Minio.                                                                    | `minioadmin`                          |
| `AWS_REGION`          | Región de AWS para el bucket de S3.                                                                       | `us-east-1`                           |
| `S3_BUCKET_NAME`      | Nombre del bucket donde se almacenarán las imágenes.                                                      | `mimascota-images`                    |
| `MINIO_ROOT_USER`     | Usuario raíz para la consola de Minio.                                                                    | `minioadmin`                          |
| `MINIO_ROOT_PASSWORD` | Contraseña raíz para la consola de Minio.                                                                 | `minioadmin`                          |


## 🧪 Testing

Para ejecutar las pruebas unitarias y de integración:

-   **Backend**:
    ```bash
    cd backend
    npm test
    ```
-   **Frontend**:
    ```bash
    cd frontend
    npm test
    ```

## 📄 Documentación de la API

La especificación de la API se encuentra documentada usando OpenAPI 3.0. Puedes encontrar los archivos de definición en el directorio `/docs`.

-   `docs/endpoints.yaml`: Resumen de los principales endpoints.
-   `docs/image-endpoints.md`: Documentación detallada del sistema de imágenes.

