import {
  ImageResponse,
  NewThread,
  Pet,
  PetRegisterResponse,
  Thread,
  ThreadResponse,
  User,
  UserSession,
} from '@/constants/types';

const API_URL = 'https://mimascota.oza.cl';

interface ApiOptions {
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
}

interface ApiResponse<T = any> {
  data: T | null;
  error: string | null;
  statusCode: number;
}

export async function fetchAPI<T = any>(
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'GET',
  options: ApiOptions = {},
): Promise<ApiResponse<T>> {
  const { headers = {}, body, timeout = 5000 } = options;

  const url = `${API_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const requestHeaders: Record<string, string> = {
      Accept: 'application/json',
      ...headers,
    };

    const fetchOptions: RequestInit = {
      method,
      signal: controller.signal,
      headers: requestHeaders,
    };

    if (['POST', 'PUT', 'PATCH'].includes(method) && body !== undefined) {
      if (body instanceof FormData) {
        fetchOptions.body = body;
        delete requestHeaders['Content-Type'];
        delete requestHeaders['content-type'];
      } else {
        if (
          !requestHeaders['Content-Type'] &&
          !requestHeaders['content-type']
        ) {
          requestHeaders['Content-Type'] = 'application/json';
        }
        fetchOptions.body =
          typeof body === 'string' ? body : JSON.stringify(body);
      }
    }

    const response = await fetch(url, fetchOptions);
    clearTimeout(timeoutId);

    const contentType = response.headers.get('content-type');
    let data: any;

    if (contentType?.includes('application/json')) {
      data = await response.json();
    } else if (contentType?.startsWith('image/')) {
      data = await response.blob();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      return {
        data: null,
        error: data.error,
        statusCode: response.status,
      };
    }

    return { data, error: null, statusCode: response.status };
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof Error) {
      return {
        data: null,
        error:
          error.name === 'AbortError'
            ? `Se agotó el tiempo de espera (${timeout}ms)`
            : error.message,
        statusCode: 500,
      };
    }

    return {
      data: null,
      error: 'Un error desconocido ha ocurrido',
      statusCode: 500,
    };
  }
}

export async function getAllPets(token: string): Promise<ApiResponse<Pet[]>> {
  return fetchAPI(`api/v1/pets`, 'GET', { headers: createTokenHeader(token) });
}

export async function createPet(
  petData: Pet,
  token: string,
): Promise<ApiResponse<Pet>> {
  return fetchAPI(`api/v1/pet`, 'POST', {
    body: petData,
    headers: createTokenHeader(token),
  });
}

export async function getPetFromID(
  petId: string,
  token: string,
): Promise<ApiResponse<Pet>> {
  return fetchAPI(`api/v1/pet/${petId}`, 'GET', {
    headers: createTokenHeader(token),
  });
}

export async function deletePetWithID(
  petId: string,
  token: string,
): Promise<ApiResponse<Pet>> {
  return fetchAPI(`api/v1/pet/${petId}`, 'DELETE', {
    headers: createTokenHeader(token),
  });
}

export async function loginUser(
  email: string,
  password: string,
): Promise<ApiResponse<UserSession>> {
  const body = {
    email,
    password,
  };

  return fetchAPI('api/v1/authorize', 'POST', { body });
}

export async function createUser(
  email: string,
  password: string,
  name: string,
): Promise<ApiResponse<User>> {
  const body = {
    email,
    password,
    name,
  };

  return fetchAPI('api/v1/owner', 'POST', { body });
}

export async function updateUserProfile(
  token: string,
  user: User,
): Promise<ApiResponse<User>> {
  return fetchAPI('api/v1/owner/profile', 'PUT', {
    body: user,
    headers: createTokenHeader(token),
  });
}

export async function getUserProfile(
  token: string,
): Promise<ApiResponse<User>> {
  return fetchAPI(`api/v1/owner/profile`, 'GET', {
    headers: createTokenHeader(token),
  });
}

function createTokenHeader(token: string) {
  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function addRegister(
  token: string,
  petId: number,
  nombre: string,
  tipo: string,
  visitDate: string,
  detalles: string,
): Promise<PetRegisterResponse> {
  return fetchAPI(`api/v1/register`, 'POST', {
    headers: createTokenHeader(token),
    body: {
      petId,
      nombre,
      tipo,
      visitDate,
      detalles,
    },
  });
}

export async function getRegister(
  token: string,
  registerId: string,
): Promise<PetRegisterResponse> {
  return fetchAPI(`api/v1/register/petId/${registerId}`, 'GET', {
    headers: createTokenHeader(token),
  });
}
export async function getRegisters(
  token: string,
  petId: string,
): Promise<PetRegisterResponse> {
  return fetchAPI(`api/v1/registers/${petId}`, 'GET', {
    headers: createTokenHeader(token),
  });
}


export async function getThreads(
  token: string,
): Promise<ApiResponse<Thread[]>> {
  return fetchAPI(`api/v1/threads`, 'GET', {
    headers: createTokenHeader(token),
  });
}

export async function createNewThread(
  token: string,
  thread: NewThread,
): Promise<ApiResponse<Thread>> {
  return fetchAPI('/api/v1/threads', 'POST', {
    body: thread,
    headers: createTokenHeader(token),
  });
}

export async function likeThread(
  token: string,
  threadId: string,
): Promise<ApiResponse<{ message: string }>> {
  return fetchAPI(`/api/v1/threads/${threadId}/like`, 'POST', {
    headers: createTokenHeader(token),
  });
}

export async function unlikeThread(
  token: string,
  threadId: string,
): Promise<ApiResponse<{ message: string }>> {
  return fetchAPI(`/api/v1/threads/${threadId}/like`, 'DELETE', {
    headers: createTokenHeader(token),
  });
}

export async function getLikedFromThread(
  token: string,
  threadId: string,
): Promise<ApiResponse<{ isLiked: boolean }>> {
  return fetchAPI(`/api/v1/threads/${threadId}/like/status`, 'GET', {
    headers: createTokenHeader(token),
  });
}

export async function uploadPetImage(
  token: string,
  imgFormData: FormData,
): Promise<ApiResponse<ImageResponse>> {
  return fetchAPI('/api/v1/images', 'POST', {
    body: imgFormData,
    headers: createTokenHeader(token),
  });
}

export async function getPetImage(imageId: string): Promise<ApiResponse<any>> {
  return fetchAPI(`api/v1/images/${imageId}`, 'GET', {});
}

export function blobToDataUri(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result as string);
    };
    reader.onerror = error => {
      reject(error);
    };
    reader.readAsDataURL(blob);
  });
}

export async function getThreadLikeStatus(
  token: string,
  threadId: string,
): Promise<ApiResponse<{ isLiked: boolean }>> {
  return fetchAPI(`/api/v1/threads/${threadId}/like/status`, 'GET', {
    headers: createTokenHeader(token),
  });
}

export async function getThreadResponses(
  token: string,
  threadId: string,
): Promise<ApiResponse<ThreadResponse[]>> {
  return fetchAPI(`/api/v1/threads/${threadId}/responses`, 'GET', {
    headers: createTokenHeader(token),
  });
}

export async function createThreadResponse(
  token: string,
  threadId: string,
  text: string,
): Promise<ApiResponse<ThreadResponse>> {
  return fetchAPI(`/api/v1/threads/${threadId}/responses`, 'POST', {
    body: { text },
    headers: createTokenHeader(token),
  });
}
