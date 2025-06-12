import request from "supertest";
import jwt from "jsonwebtoken";
import { app } from "../services/app";
import { MockAuthService } from "../services/auth";

describe("Auth related tests", () => {
  it("should be able to get an session token", async () => {
    app.locals.authService = new MockAuthService();
    const userId = await app.locals.authService.createUser(
      "fraco@oxza.cl",
      "543287523",
      "Francisco Carvajal",
    );

    const response = await request(app)
      .post("/api/v1/authorize")
      .send({
        email: "fraco@oxza.cl",
        password: "543287523",
      })
      .expect(200);

    const token = response.body.token;
    expect(token).toBeDefined();

    const decodedToken = jwt.decode(token);
    expect(decodedToken).toBeDefined();
    expect(decodedToken!.sub).toEqual(userId);
  });

  it("should not be able to get an session token", async () => {
    app.locals.authService = new MockAuthService();

    await app.locals.authService.createUser(
      "fraco@oxza.cl",
      "543287523",
      "Francisco Carvajal",
    );

    const response = await request(app)
      .post("/api/v1/authorize")
      .send({
        email: "fraco@oxza.cl",
        password: "5432875234",
      })
      .expect(401);

    expect(response.body).toEqual({
      error: "Invalid credentials",
    });
  });
});
