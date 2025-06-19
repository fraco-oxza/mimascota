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
  birthday?: Date;
  petType: typeof PET_TYPES;
  breed?: string;
  weight?: number;
  chipNumber?: string;
  photoUrl?: string;
}

export const PET_TYPES_KEYS = Object.keys(PET_TYPES) as [
  keyof typeof PET_TYPES,
  ...(keyof typeof PET_TYPES)[],
];

export interface User {
  name: string;
  email: string;
  password?: string;
}

export interface PetRegister {
  id: number;
  name: string;
  description: string;
  type: string;
  createdAt: string;
}

export interface PetRegisterResponse {
  data: PetRegister[] | null;
  error: string | null;
  statusCode: number;
}
