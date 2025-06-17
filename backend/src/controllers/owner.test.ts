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
      await request(app).post("/api/v1/owner").send({
        email: "profile@test.com",
        password: "password123",
        name: "Profile User",
      });

      // Login to get token
      const loginResponse = await request(app).post("/api/v1/authorize").send({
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

  describe("PUT /api/v1/owner/profile", () => {
    it("Should update owner name when authenticated with valid token", async () => {
      // Create a user first
      await request(app).post("/api/v1/owner").send({
        email: "update@test.com",
        password: "password123",
        name: "Original Name",
      });

      // Login to get token
      const loginResponse = await request(app).post("/api/v1/authorize").send({
        email: "update@test.com",
        password: "password123",
      });

      const token = loginResponse.body.token;

      // Update profile
      const response = await request(app)
        .put("/api/v1/owner/profile")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Updated Name" })
        .expect(200)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({
        id: 321,
        name: "Updated Name",
        email: "update@test.com",
      });
    });

    it("Should update owner email when authenticated with valid token", async () => {
      // Create a user first
      await request(app).post("/api/v1/owner").send({
        email: "original@test.com",
        password: "password123",
        name: "Test User",
      });

      // Login to get token
      const loginResponse = await request(app).post("/api/v1/authorize").send({
        email: "original@test.com",
        password: "password123",
      });

      const token = loginResponse.body.token;

      // Update profile
      const response = await request(app)
        .put("/api/v1/owner/profile")
        .set("Authorization", `Bearer ${token}`)
        .send({ email: "updated@test.com" })
        .expect(200)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({
        id: 321,
        name: "Test User",
        email: "updated@test.com",
      });
    });

    it("Should update owner password when authenticated with valid token", async () => {
      // Create a user first
      await request(app).post("/api/v1/owner").send({
        email: "password@test.com",
        password: "oldpassword123",
        name: "Test User",
      });

      // Login to get token
      const loginResponse = await request(app).post("/api/v1/authorize").send({
        email: "password@test.com",
        password: "oldpassword123",
      });

      const token = loginResponse.body.token;

      // Update profile
      const response = await request(app)
        .put("/api/v1/owner/profile")
        .set("Authorization", `Bearer ${token}`)
        .send({ password: "newpassword123" })
        .expect(200)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({
        id: 321,
        name: "Test User",
        email: "password@test.com",
      });

      // Verify new password works
      const newLoginResponse = await request(app)
        .post("/api/v1/authorize")
        .send({
          email: "password@test.com",
          password: "newpassword123",
        })
        .expect(200);

      expect(newLoginResponse.body).toHaveProperty("token");
    });

    it("Should update multiple fields at once", async () => {
      // Create a user first
      await request(app).post("/api/v1/owner").send({
        email: "multiple@test.com",
        password: "password123",
        name: "Original Name",
      });

      // Login to get token
      const loginResponse = await request(app).post("/api/v1/authorize").send({
        email: "multiple@test.com",
        password: "password123",
      });

      const token = loginResponse.body.token;

      // Update profile
      const response = await request(app)
        .put("/api/v1/owner/profile")
        .set("Authorization", `Bearer ${token}`)
        .send({
          name: "New Name",
          email: "newemail@test.com",
          password: "newpassword123",
        })
        .expect(200)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({
        id: 321,
        name: "New Name",
        email: "newemail@test.com",
      });
    });

    it("Should return 401 when no token is provided", async () => {
      const response = await request(app)
        .put("/api/v1/owner/profile")
        .send({ name: "New Name" })
        .expect(401)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({
        error: "Access token required",
      });
    });

    it("Should return 403 when invalid token is provided", async () => {
      const response = await request(app)
        .put("/api/v1/owner/profile")
        .set("Authorization", "Bearer invalid_token")
        .send({ name: "New Name" })
        .expect(403)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({
        error: "Invalid or expired token",
      });
    });

    it("Should return 400 when no fields are provided", async () => {
      // Create a user first
      await request(app).post("/api/v1/owner").send({
        email: "empty@test.com",
        password: "password123",
        name: "Test User",
      });

      // Login to get token
      const loginResponse = await request(app).post("/api/v1/authorize").send({
        email: "empty@test.com",
        password: "password123",
      });

      const token = loginResponse.body.token;

      // Try to update with no fields
      const response = await request(app)
        .put("/api/v1/owner/profile")
        .set("Authorization", `Bearer ${token}`)
        .send({})
        .expect(400)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({
        error: "At least one field (name, email, or password) must be provided",
      });
    });

    it("Should return 400 when email format is invalid", async () => {
      // Create a user first
      await request(app).post("/api/v1/owner").send({
        email: "invalid@test.com",
        password: "password123",
        name: "Test User",
      });

      // Login to get token
      const loginResponse = await request(app).post("/api/v1/authorize").send({
        email: "invalid@test.com",
        password: "password123",
      });

      const token = loginResponse.body.token;

      // Try to update with invalid email
      const response = await request(app)
        .put("/api/v1/owner/profile")
        .set("Authorization", `Bearer ${token}`)
        .send({ email: "invalid-email" })
        .expect(400)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({
        error: "Invalid email format",
      });
    });

    it("Should return 400 when password is too short", async () => {
      // Create a user first
      await request(app).post("/api/v1/owner").send({
        email: "shortpass@test.com",
        password: "password123",
        name: "Test User",
      });

      // Login to get token
      const loginResponse = await request(app).post("/api/v1/authorize").send({
        email: "shortpass@test.com",
        password: "password123",
      });

      const token = loginResponse.body.token;

      // Try to update with short password
      const response = await request(app)
        .put("/api/v1/owner/profile")
        .set("Authorization", `Bearer ${token}`)
        .send({ password: "123" })
        .expect(400)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({
        error: "Password must be at least 8 characters long",
      });
    });

    it("Should return 400 when email already exists", async () => {
      // Create first user
      await request(app).post("/api/v1/owner").send({
        email: "first@test.com",
        password: "password123",
        name: "First User",
      });

      // Create second user
      await request(app).post("/api/v1/owner").send({
        email: "second@test.com",
        password: "password123",
        name: "Second User",
      });

      // Login as second user
      const loginResponse = await request(app).post("/api/v1/authorize").send({
        email: "second@test.com",
        password: "password123",
      });

      const token = loginResponse.body.token;

      // Try to update second user's email to first user's email
      const response = await request(app)
        .put("/api/v1/owner/profile")
        .set("Authorization", `Bearer ${token}`)
        .send({ email: "first@test.com" })
        .expect(400)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({
        error: "Email already exists",
      });
    });

    it("Should return 404 when user is not found", async () => {
      // Create a token for a non-existent user
      const jwt = require("jsonwebtoken");
      const fakeToken = jwt.sign({ sub: 999999 }, "81fee6c53cb1546d6a80");

      const response = await request(app)
        .put("/api/v1/owner/profile")
        .set("Authorization", `Bearer ${fakeToken}`)
        .send({ name: "New Name" })
        .expect(404)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({
        error: "Owner not found",
      });
    });
  });
});
