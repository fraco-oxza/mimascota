import {AuthService} from "../services/auth";

declare global {
    namespace Express {
        interface Locals {
            authService: AuthService;
        }
    }
}