import express from "express";

export async function authorize(
  request: express.Request,
  response: express.Response,
) {
  const { email, password } = await request.body;

  try {
    const token = await request.app.locals.authService.createSession(
      email,
      password,
    );
    response.status(200).send({ token });
  } catch (err) {
    if (err instanceof Error && err.message == "Invalid credentials") {
      response.status(401).send({ error: "Invalid credentials" });
    } else {
      console.error(err);
      response.status(500).send({ error: "Internal server error" });
    }
  }
}
