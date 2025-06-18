/// <reference path="../types/express.d.ts" />
import express from "express";
import { app } from "../services/app";

export async function createPet(
  request: express.Request,
  response: express.Response
): Promise<void> {
  try {
    const { name, birthday, type, breed, weight, chipNumber, photoUrl } =
      request.body;

    const ownerId = request.user?.id;

    if (!ownerId) {
      response
        .status(403)
        .json({ error: "Unauthorized: User ID not found in token" });
      return;
    }

    if (!name || !type) {
      response.status(400).json({ error: "Name and Type field are required" });
      return;
    }

    const id = await app.locals.petService.createPet(
      ownerId,
      name,
      birthday,
      type,
      breed,
      weight,
      chipNumber,
      photoUrl
    );

    response.status(200).json({
      id,
      ownerId,
      name,
      birthday,
      type,
      breed,
      weight,
      chipNumber,
      photoUrl,
    });
  } catch (err: any) {
    if (err.message === "Pet already exists") {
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
  const { ownerId: bodyOwnerId } = request.body;
  const sessionOwnerId = request.user?.id;
  let targetOwnerId: number;

  if (!sessionOwnerId) {
    response
      .status(401)
      .json({ error: "Unauthorized: User session not found" });
    return;
  }

  if (bodyOwnerId !== undefined) {
    const numericBodyOwnerId = Number(bodyOwnerId);
    if (isNaN(numericBodyOwnerId)) {
      response.status(400).json({ error: "Invalid ownerId format in body" });
      return;
    }
    if (numericBodyOwnerId !== sessionOwnerId) {
      response.status(403).json({
        error: "Forbidden: Provided ownerId does not match session ownerId",
      });
      return;
    }
    targetOwnerId = numericBodyOwnerId;
  } else {
    targetOwnerId = sessionOwnerId;
  }

  try {
    const pets = await app.locals.petService.getPetsByOwnerId(targetOwnerId);
    if (pets && pets.length > 0) {
      response.status(200).json(pets);
    } else if (pets && pets.length === 0) {
      response.status(404).json({ message: "No pets found for this owner" });
    }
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
