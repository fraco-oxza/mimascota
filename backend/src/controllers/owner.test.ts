import request from "supertest";
import { app } from "../services/app";
import { AuthService } from "../services/auth";
import jwt from "jsonwebtoken";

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
      .expect("Content-Type", /json/)
      .expect(200);

    expect(response.body.id).toEqual(321);
    expect(response.body.email).toEqual("test@gmail.com");
    expect(response.body.name).toEqual("Alumno Carrasco");
  });
});
