import request from "supertest";
import { app } from "../services/app";
import { MockAuthService } from "../services/auth";

describe("Owner related tests", () => {
  let authService: MockAuthService;

  beforeEach(() => {
    authService = new MockAuthService();
    app.locals.authService = authService;
  });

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

  it("Should not allow to create two users with the same email", async () => {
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

  describe("GET /api/v1/owner/profile", () => {
    it("Should return owner profile when authenticated with valid token", async () => {
      // Create a user first
      await request(app)
        .post("/api/v1/owner")
        .send({
          email: "profile@test.com",
          password: "password123",
          name: "Profile User",
        });

      // Login to get token
      const loginResponse = await request(app)
        .post("/api/v1/authorize")
        .send({
          email: "profile@test.com",
          password: "password123",
        });

      const token = loginResponse.body.token;

      // Get profile
      const response = await request(app)
        .get("/api/v1/owner/profile")
        .set("Authorization", `Bearer ${token}`)
        .expect(200)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({
        id: 321,
        name: "Profile User",
        email: "profile@test.com",
      });
    });

    it("Should return 401 when no token is provided", async () => {
      const response = await request(app)
        .get("/api/v1/owner/profile")
        .expect(401)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({
        error: "Access token required",
      });
    });

    it("Should return 403 when invalid token is provided", async () => {
      const response = await request(app)
        .get("/api/v1/owner/profile")
        .set("Authorization", "Bearer invalid_token")
        .expect(403)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({
        error: "Invalid or expired token",
      });
    });

    it("Should return 401 when token is malformed", async () => {
      const response = await request(app)
        .get("/api/v1/owner/profile")
        .set("Authorization", "malformed_auth_header")
        .expect(401)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({
        error: "Access token required",
      });
    });

    it("Should return 404 when user is not found", async () => {
      // Create a token for a non-existent user
      const jwt = require("jsonwebtoken");
      const fakeToken = jwt.sign({ sub: 999999 }, "81fee6c53cb1546d6a80");

      const response = await request(app)
        .get("/api/v1/owner/profile")
        .set("Authorization", `Bearer ${fakeToken}`)
        .expect(404)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({
        error: "Owner not found",
      });
    });
  });
});
