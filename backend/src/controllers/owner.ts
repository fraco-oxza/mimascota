import express from "express";
import { app } from "../services/app";

export async function createOwner(
  request: express.Request,
  response: express.Response
) {
  const { email, password, name } = await request.body;
  if (!email || !password || !name) {
    response
      .status(400)
      .json({ error: "Email, password and name is required" });
    return;
  }

  try {
    const id = await app.locals.authService.createUser(email, password, name);
    response.status(200).send({ id, name, email });
  } catch (err: any) {
    if (err.message === "User already exists") {
      response.status(400).json({ error: err.message });
    } else {
      console.error("Error creating owner:", err); // Log the actual error here
      response.status(500).json({ error: "Internal server error" });
    }
  }
}

export async function getOwnerProfile(
  request: express.Request,
  response: express.Response
) {
  try {
    const ownerId = request.user?.id;

    if (!ownerId) {
      response.status(401).json({ error: "User not authenticated" });
      return;
    }

    const ownerProfile =
      await request.app.locals.authService.getOwnerProfile(ownerId);

    if (!ownerProfile) {
      response.status(404).json({ error: "Owner not found" });
      return;
    }

    response.status(200).json(ownerProfile);
  } catch (err: any) {
    console.error(err);
    response.status(500).json({ error: "Internal server error" });
  }
}
