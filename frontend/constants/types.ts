export enum PET_TYPES {
  DOG = 'Perro',
  CAT = 'Gato',
  FISH = 'Pez',
  BIRD = 'Ave',
  REPTILE = 'Reptil',
  RODENT = 'Roedor',
  OTHER = 'Otro',
}

export interface Pet {
  id?: string;
  name: string;
  birthday?: string;
  petType: typeof PET_TYPES;
  breed?: string;
  weight?: number;
  chipNumber?: string;
  photoUrl?: string;
  photo?: string;
}

export const PET_TYPES_KEYS = Object.keys(PET_TYPES) as [
  keyof typeof PET_TYPES,
  ...(keyof typeof PET_TYPES)[],
];

export interface User {
  id: number;
  name: string;
  email: string;
  password?: string;
}

export interface PetRegister {
  nombre: string;
  visitDate: string | number | Date;
  id: number;
  name: string;
  detalles: string;
  tipo: string;
  createdAt: string;
}

export interface PetRegisterResponse {
  data: PetRegister[] | null;
  error: string | null;
  statusCode: number;
}

export interface NewThread {
  threadType: typeof THREAD_TYPES;
  title: string;
  description: string;
}

export interface Thread {
  id: string;
  title: string;
  description: string;
  threadType: typeof THREAD_TYPES;
  createdAt: Date;
  ownerId: string;
  ownerName: string;
  likeCount: number;
  threadCountResponses: number;
}

export enum THREAD_TYPES {
  Help = 'Ayuda',
  Adoption = 'Adopción',
  Health = 'Salud',
  Training = 'Entrenamiento',
  General = 'General',
  Lost = 'Perdidos',
}

export const THREAD_TYPES_KEYS = Object.keys(THREAD_TYPES) as [
  keyof typeof THREAD_TYPES,
  ...(keyof typeof THREAD_TYPES)[],
];

export interface ThreadResponse {
  id: number;
  text: string;
  createdAt: Date;
  threadId: number;
  ownerId: number;
  ownerName: string;
}

export interface ImageResponse {
  success: boolean;
  imageId: string;
  id: number;
}

export interface UserSession {
  token: string;
}
