import request from "supertest";
import { app } from "../services/app";
import { MockImageService } from "../services/image";
import { MockAuthService } from "../services/auth";

describe("Image endpoints", () => {
  beforeEach(() => {
    app.locals.imageService = new MockImageService();
    app.locals.authService = new MockAuthService();
  });

  describe("POST /api/v1/images", () => {
    it("should upload an image successfully", async () => {
      // First create a user and get token
      await app.locals.authService.createUser("test@example.com", "password", "Test User");
      const token = await app.locals.authService.createSession("test@example.com", "password");

      const response = await request(app)
        .post("/api/v1/images")
        .set("Authorization", `Bearer ${token}`)
        .attach("image", Buffer.from("fake image data"), "test.jpg")
        .expect(201);

      expect(response.body).toHaveProperty("success", true);
      expect(response.body).toHaveProperty("imageId");
      expect(response.body).toHaveProperty("id");
    });

    it("should reject request without authentication", async () => {
      await request(app)
        .post("/api/v1/images")
        .attach("image", Buffer.from("fake image data"), "test.jpg")
        .expect(401);
    });

    it("should reject request without image file", async () => {
      // First create a user and get token
      await app.locals.authService.createUser("test@example.com", "password", "Test User");
      const token = await app.locals.authService.createSession("test@example.com", "password");

      await request(app)
        .post("/api/v1/images")
        .set("Authorization", `Bearer ${token}`)
        .expect(400);
    });
  });

  describe("GET /api/v1/images/:imageId", () => {
    it("should return an image", async () => {
      // First upload an image
      await app.locals.authService.createUser("test@example.com", "password", "Test User");
      const token = await app.locals.authService.createSession("test@example.com", "password");

      const uploadResponse = await request(app)
        .post("/api/v1/images")
        .set("Authorization", `Bearer ${token}`)
        .attach("image", Buffer.from("fake image data"), "test.jpg");

      const imageId = uploadResponse.body.imageId;

      const response = await request(app)
        .get(`/api/v1/images/${imageId}`)
        .expect(200);

      expect(response.headers["content-type"]).toContain("image");
    });

    it("should return 404 for non-existent image", async () => {
      await request(app)
        .get("/api/v1/images/non-existent-id")
        .expect(404);
    });
  });

  describe("GET /api/v1/images/:imageId/metadata", () => {
    it("should return image metadata", async () => {
      // First upload an image
      await app.locals.authService.createUser("test@example.com", "password", "Test User");
      const token = await app.locals.authService.createSession("test@example.com", "password");

      const uploadResponse = await request(app)
        .post("/api/v1/images")
        .set("Authorization", `Bearer ${token}`)
        .attach("image", Buffer.from("fake image data"), "test.jpg");

      const imageId = uploadResponse.body.imageId;

      const response = await request(app)
        .get(`/api/v1/images/${imageId}/metadata`)
        .expect(200);

      expect(response.body).toHaveProperty("id");
      expect(response.body).toHaveProperty("originalName");
      expect(response.body).toHaveProperty("mimeType");
      expect(response.body).toHaveProperty("size");
      expect(response.body).toHaveProperty("createdAt");
    });

    it("should return 404 for non-existent image", async () => {
      await request(app)
        .get("/api/v1/images/non-existent-id/metadata")
        .expect(404);
    });
  });
});
