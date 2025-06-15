import {AuthService} from "../services/auth";
import { PetService } from "../services/pet";

declare global {
    namespace Express {
        interface Locals {
            authService: AuthService;
            petService: PetService;
        }
        
        interface Request {
            user?: {
                id: number;
            };
        }
    }
}

export {};
