/// <reference path="../types/express.d.ts" />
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

export async function updateOwnerProfile(
  request: express.Request,
  response: express.Response
) {
  try {
    const ownerId = request.user?.id;

    if (!ownerId) {
      response.status(401).json({ error: "User not authenticated" });
      return;
    }

    const { name, email, password } = request.body;

    // Validate that at least one field is provided
    if (!name && !email && !password) {
      response.status(400).json({ 
        error: "At least one field (name, email, or password) must be provided" 
      });
      return;
    }

    // Validate email format if provided
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      response.status(400).json({ error: "Invalid email format" });
      return;
    }

    // Validate password length if provided
    if (password && password.length < 8) {
      response.status(400).json({ 
        error: "Password must be at least 8 characters long" 
      });
      return;
    }

    const updates: { name?: string; email?: string; password?: string } = {};
    if (name) updates.name = name;
    if (email) updates.email = email;
    if (password) updates.password = password;

    const updatedProfile = await request.app.locals.authService.updateOwnerProfile(
      ownerId,
      updates
    );

    if (!updatedProfile) {
      response.status(404).json({ error: "Owner not found" });
      return;
    }

    response.status(200).json(updatedProfile);
  } catch (err: any) {
    if (err.message === "Email already exists") {
      response.status(400).json({ error: err.message });
    } else {
      console.error(err);
      response.status(500).json({ error: "Internal server error" });
    }
  }
}
