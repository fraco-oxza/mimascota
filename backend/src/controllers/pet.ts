/// <reference path="../types/express.d.ts" />
import express from "express";
import { app } from "../services/app";
import { 
  ValidationError, 
  AuthenticationError, 
  AuthorizationError, 
  NotFoundError 
} from "../types/errors";
import { catchAsync, sendSuccess } from "../middleware/errorHandler";

export const createPet = catchAsync(async (
  request: express.Request,
  response: express.Response
): Promise<void> => {
  const { name, birthday, petType, breed, weight, chipNumber, photo } =
    request.body;

  const ownerId = request.user?.id;

  if (!ownerId) {
    throw new AuthenticationError("User ID not found in token");
  }
  
  if (!name || !petType) {
    throw new ValidationError("Name and Type field are required");
  }

  const id = await app.locals.petService.createPet(
    ownerId,
    name,
    birthday,
    petType,
    breed,
    weight,
    chipNumber === "" ? null : chipNumber, // Allow empty string to be treated as null
    photo
  );
  
  // Get the created pet to ensure consistent data formatting
  const createdPet = await app.locals.petService.getAPetByPetId(id);

  if (!createdPet) {
    throw new NotFoundError("Failed to retrieve created pet");
  }
  
  sendSuccess(response, createdPet);
});

export const getPetsByOwnerId = catchAsync(async (
  request: express.Request,
  response: express.Response
): Promise<void> => {
  const ownerId = request.user?.id;
  
  if (!ownerId) {
    throw new AuthenticationError("User ID not found in token");
  }

  const pets = await app.locals.petService.getPetsByOwnerId(ownerId);
  sendSuccess(response, pets);
});

//solo una mascota
export const getAPetByPetId = catchAsync(async (
  request: express.Request,
  response: express.Response
): Promise<void> => {
  const { petId } = request.params;
  
  if (!petId) {
    throw new ValidationError("Pet ID is required");
  }

  const pet = await app.locals.petService.getAPetByPetId(Number(petId));
  
  if (!pet) {
    throw new NotFoundError("Pet");
  }
  
  if (pet.ownerId !== request.user?.id) {
    throw new AuthorizationError("Unauthorized");
  }
  
  sendSuccess(response, pet);
});
export const deletePetById = catchAsync(async (
  request: express.Request,
  response: express.Response
): Promise<void> => {
  const { petId } = request.params;
  
  if (!petId) {
    throw new ValidationError("Pet ID is required");
  }

  const pet = await app.locals.petService.deletePetById(Number(petId));
  
  if (pet === null) {
    throw new NotFoundError("Pet");
  }
  
  if (pet.ownerId !== request.user?.id) {
    throw new AuthorizationError("Unauthorized");
  }
  
  sendSuccess(response, pet);
});
