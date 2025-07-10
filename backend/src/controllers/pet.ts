/// <reference path="../types/express.d.ts" />
import express from "express";
import { app } from "../services/app";

export async function createPet(
  request: express.Request,
  response: express.Response
): Promise<void> {
  try {
    const { name, birthday, petType, breed, weight, chipNumber, photo } =
      request.body;

    const ownerId = request.user?.id;

    if (!ownerId) {
      response
        .status(403)
        .json({ error: "Unauthorized: User ID not found in token" });
      return;
    }

    if (!name || !petType) {
      response.status(400).json({ error: "Name and Type field are required" });
      return;
    }

    const id = await app.locals.petService.createPet(
      ownerId,
      name,
      birthday,
      petType,
      breed,
      weight,
      chipNumber,
      photo
    );

    // Get the created pet to ensure consistent data formatting
    const createdPet = await app.locals.petService.getAPetByPetId(id);
    
    if (!createdPet) {
      response.status(500).json({ error: "Failed to retrieve created pet" });
      return;
    }
    // retornar un objeto sin chipNumber si no lo tiene
    if (!createdPet.chipNumber) {
      const { chipNumber: _, ...petWithoutChip } = createdPet;
      response.status(200).json(petWithoutChip);
    } else {
      response.status(200).json(createdPet);
    }
  } catch (err: any) {
    if (err.message === "Pet already exists" || err.message === "Invalid birthday format") {
      response.status(400).json({ error: err.message });
    } else {
      console.error("Error creating pet:", err);
      response.status(500).json({ error: "Internal server error" });
    }
  }
}

export async function getPetsByOwnerId(
  request: express.Request,
  response: express.Response
): Promise<void> {
  const ownerId = request.user?.id;
  if (!ownerId) {
    response.status(403).json({ error: "Unauthorized" });
    return;
  }
  try {
    const pets = await app.locals.petService.getPetsByOwnerId(Number(ownerId));
    response.status(200).json(pets);
  } catch (err: any) {
    console.error("Error fetching pets:", err);
    response.status(500).json({ error: "Internal server error" });
  }
}

//solo una mascota
export async function getAPetByPetId(
  request: express.Request,
  response: express.Response
): Promise<void> {
  const { petId } = request.params;
  if (petId === null) {
    response.status(400).json({ error: "Pet ID is required" });
    return;
  }
  try {
    const pet = await app.locals.petService.getAPetByPetId(Number(petId));
    if (!pet) {
      response.status(404).json({ error: "Pet not found" });
      return;
    }
    if (pet.ownerId !== request.user?.id) {
      response.status(403).json({ error: "Unauthorized" });
      return;
    }
    response.status(200).json(pet);
  } catch (err: any) {
    console.error("Error fetching a pet", err);
    if (err.message === "Pet not found") {
      response.status(404).json({ error: "Pet not found" });
    } else {
      response.status(500).json({ error: "Internal server error" });
    }
  }
}
export async function deletePetById(
  request: express.Request,
  response: express.Response
): Promise<void> {
  const { petId } = request.params;
  if (petId === null) {
    response.status(400).json({ error: "Pet ID is required" });
    return;
  }
  try {
    const pet = await app.locals.petService.deletePetById(Number(petId));
    if (pet === null) {
      response.status(404).json({ error: "Pet not found" });
      return;
    }
    if (pet.ownerId !== request.user?.id) {
      response.status(403).json({ error: "Unauthorized" });
      return;
    }
    response.status(200).json(pet);
  } catch (err: any) {
    console.error("Error deletenig pet", err);
    if (err.message === "Pet not found") {
      response.status(404).json({ error: "Pet not found" });
    } else {
      response.status(500).json({ error: "Internal server error" });
    }
  }
}
