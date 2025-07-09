import { AuthService } from "../services/auth";
import { PetService } from "../services/pet";
import { medicalHistory } from "../services/medicalHistory";
import { ThreadService } from "../services/thread";
import { ImageService } from "../services/image";
declare global {
  namespace Express {
    interface Locals {
      authService: AuthService;
      petService: PetService;
      medicalRegisterService: medicalHistory;
      threadService: ThreadService;
      imageService: ImageService;
    }

    interface Request {
      user?: {
        id: number;
      };
    }
  }
}

export {};
