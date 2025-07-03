import express from "express";

export async function authorize(
  request: express.Request,
  response: express.Response
) {
  const { email, password } = request.body;

  if (!email || !password) {
    return response
      .status(400)
      .send({ error: "Email and password are required" });
  }

  try {
    const token = await request.app.locals.authService.createSession(
      email,
      password
    );
    if (!token) {
      return response.status(401).send({ error: "Invalid credentials" });
    }
    response.status(200).send({ token });
  } catch (err) {
    if (err instanceof Error && err.message === "Invalid credentials") {
      return response.status(401).send({ error: "Invalid credentials" });
    } else {
      console.error(err);
      return response.status(500).send({ error: "Internal server error" });
    }
  }
}
