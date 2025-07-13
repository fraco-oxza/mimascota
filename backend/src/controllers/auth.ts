import express from "express";

export async function authorize(
  request: express.Request,
  response: express.Response
) {
  const { email, password } = await request.body;

  try {
    const token = await request.app.locals.authService.createSession(
      email,
      password
    );
    response.status(200).send({ token });
  } catch (err) {
    if (err instanceof Error && err.message === "Invalid credentials") {
      response.status(401).send({
        error: "Invalid credentials. Please check your email and password."
      });
    } else if (err instanceof Error && err.message === "User not found") {
      response.status(404).send({
        error: "User not found. Please check the provided email."
      });
    } else if (err instanceof Error && err.message === "Database error") {
      response.status(500).send({
        error: "There was an issue connecting to the server. Please try again later."
      });
    } else {
      console.error("Error details:", err);
      response.status(500).send({
        error: "Internal server error. Please try again later."
      });
    }
  }
}
