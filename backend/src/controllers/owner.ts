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
  const id = await app.locals.authService.createUser(email, password, name);
  response.status(200).send({ id, name, email });
}
