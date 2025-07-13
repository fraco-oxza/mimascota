export interface PetRegister {
  id: number;
  nombre: string;
  tipo: string;
  visitDate: string;
  detalles: string;
}

export interface PetRegisterResponse {
  data: PetRegister[] | null;
  error: string | null;
  statusCode: number;
}
