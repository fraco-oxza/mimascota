import request from "supertest";
import { app } from "../services/app";
import { AuthService } from "../services/auth";
import jwt from "jsonwebtoken";
import express from "express";
import { authorize } from "./auth";
import { createOwner } from "./owner";

class MockAuthService implements AuthService {
  #idOfCreate: number = 321;

  async createUser(
    email: string,
    password: string,
    name: string,
  ): Promise<number> {
    return this.#idOfCreate;
  }

  async createSession(email: string, password: string): Promise<string> {
    const token = jwt.sign({ sub: this.#idOfCreate }, "81fee6c53cb1546d6a80");
    return token;
  }
}

describe("Owner related tests", () => {
  app.locals.authService = new MockAuthService();

  it("Should create a new user and return the id", async () => {
    const response = await request(app)
      .post("/api/v1/owner")
      .send({
        email: "test@gmail.com",
        password: "JfasdkjchasdCADS",
        name: "Alumno Carrasco",
      })
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({
      id: 321,
      email: "test@gmail.com",
      name: "Alumno Carrasco",
    });
  });

  it("Should failed when try to add user without password", async () => {
    const response = await request(app)
      .post("/api/v1/owner")
      .send({
        name: "Nombre de alguien",
        email: "test@gmail2.com",
      })
      .set("Content-Type", "application/json")
      .set("Accepted", "application/json")
      .expect(400)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({
      error: "Email, password and name is required",
    });
  });
});
