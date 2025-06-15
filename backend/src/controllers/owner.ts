import express from "express";
import { app } from "../services/app";

export async function createOwner(
  request: express.Request,
  response: express.Response,
) {
  const { email, password, name } = await request.body;
  if (!email || !password || !name) {
    response.status(400).json({error: "Email, password and name is required"});
    return;
  }

  try {
    const id = await app.locals.authService.createUser(email, password, name);
    response.status(200).send({ id, name, email });
  } catch (err: any) {
    if (err.message === "User already exists") {
      response.status(400).json({ error: err.message });
    } else {
      console.error(response);
      response.status(500).json({ error: "Internal server error" });
    }
  }
}

