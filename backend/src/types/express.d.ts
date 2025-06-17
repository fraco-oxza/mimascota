import { AuthService } from "../services/auth";
import { PetService } from "../services/pet";
import { medicalHistory } from "../services/medicalHistory";
declare global {
  namespace Express {
    interface Locals {
      authService: AuthService;
      petService: PetService;
      medicalRegisterService: medicalHistory;
    }

    interface Request {
      user?: {
        id: number;
      };
    }
  }
}

export {};
