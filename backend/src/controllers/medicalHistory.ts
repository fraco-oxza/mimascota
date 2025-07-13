import express from "express";
import { app } from "../services/app";
import { 
  ValidationError, 
  AuthenticationError, 
  AuthorizationError, 
  NotFoundError 
} from "../types/errors";
import { catchAsync, sendSuccess } from "../middleware/errorHandler";

export const createMedicalRegister = catchAsync(async (
  request: express.Request,
  response: express.Response
): Promise<void> => {
  const { petId, nombre, tipo, visitDate, detalles } = request.body;
  
  if (!petId || !nombre || !tipo || !visitDate || !detalles) {
    throw new ValidationError("All fields are required");
  }

  const pet = await app.locals.medicalRegisterService.getAPet(Number(petId));
  
  if (!pet) {
    throw new NotFoundError("Pet");
  }

  if (pet.ownerId !== request.user?.id) {
    throw new AuthorizationError("Unauthorized");
  }

  const id = await app.locals.medicalRegisterService.createMedicalRegister(
    petId,
    nombre,
    tipo,
    visitDate,
    detalles
  );

  sendSuccess(response, {
    id,
    petId,
    nombre,
    tipo,
    visitDate,
    detalles,
  });
});

export const getMedicalHistoryByPetId = catchAsync(async (
  request: express.Request,
  response: express.Response
): Promise<void> => {
  const { petId } = request.params;
  
  if (!petId) {
    throw new ValidationError("petId is required");
  }

  const pet = await app.locals.petService.getAPetByPetId(Number(petId));
  
  if (!pet) {
    throw new NotFoundError("Pet");
  }
  
  if (pet.ownerId !== request.user?.id) {
    throw new AuthorizationError("Unauthorized");
  }
  
  const medicalHistory = await app.locals.medicalRegisterService.getMedicalHistoryByPetId(
    Number(petId)
  );
  
  sendSuccess(response, medicalHistory);
});

export const getOneMedicalHistory = catchAsync(async (
  request: express.Request,
  response: express.Response
): Promise<void> => {
  const { petId, registerId } = request.params;
  
  if (!registerId) {
    throw new ValidationError("registerId is required");
  }

  const register = await app.locals.medicalRegisterService.getOneMedicalHistory(
    Number(registerId)
  );
  
  if (!register) {
    throw new NotFoundError("Register");
  }
  
  const pet = await app.locals.medicalRegisterService.getAPet(Number(petId));
  
  if (!pet) {
    throw new NotFoundError("Pet");
  }
  
  if (pet.ownerId !== request.user?.id) {
    throw new AuthorizationError("Unauthorized");
  }
  
  sendSuccess(response, register);
});
