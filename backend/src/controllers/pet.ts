import express from "express";
import { app } from "../services/app";


export async function createPet(
  request: express.Request,
  response: express.Response
): Promise<void> {
  try {
    const { name, birthday, type, breed, chipNumber, photoUrl } = request.body;

    if (!name || !birthday || !type || !breed || !chipNumber || !photoUrl) {
      response.status(400).json({ error: "All fields are required" });
      return;
    }

    const id = await app.locals.petService.createPet(
      name,
      birthday,
      type,
      breed,
      chipNumber,
      photoUrl
    );

    response.status(200).json({
      id,
      name,
      birthday,
      type,
      breed,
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