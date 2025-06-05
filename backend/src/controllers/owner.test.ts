import request from "supertest";
import { app } from "../services/app";
import { AuthService } from "../services/auth";
import jwt from "jsonwebtoken";

class MockAuthService implements AuthService {
  users: Map<string, { password: string; name: string }> = new Map();

  async createUser(
    email: string,
    password: string,
    name: string,
  ): Promise<number> {
    if (this.users.has(email)) {
      throw new Error("User already exists");
    }

    this.users.set(email, { password, name });
    return 321; // Mocked user ID
  }

  async createSession(email: string, password: string): Promise<string> {
    const token = jwt.sign({ sub: 321 }, "81fee6c53cb1546d6a80");
    return token;
  }
}

describe("Owner related tests", () => {
  it("Should create a new user and return the id", async () => {
    app.locals.authService = new MockAuthService();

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
    app.locals.authService = new MockAuthService();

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

  it("Should not allow to create two users with the same email", async () => {
    app.locals.authService = new MockAuthService();

    await request(app)
      .post("/api/v1/owner")
      .send({ name: "Random", email: "fraco@r.com", password: "412312387" });

    const response = await request(app)
      .post("/api/v1/owner")
      .send({
        name: "Random2",
        email: "fraco@r.com",
        password: "casjkhcasdkjchasdkj",
      })
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({
      error: "User already exists",
    });
  });
});
