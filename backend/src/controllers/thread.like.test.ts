import request from "supertest";
import { app } from "../services/app";
import { MockAuthService } from "../services/auth";
import { ThreadService } from "../services/thread";

describe("Thread Likes API", () => {
  let authService: MockAuthService;
  let token: string;

  const mockThreadService: ThreadService = {
    getThreads: jest.fn(),
    createThread: jest.fn(),
    getThreadResponses: jest.fn(),
    createResponse: jest.fn(),
    likeThread: jest.fn(),
    unlikeThread: jest.fn(),
    getThreadLikeStatus: jest.fn(),
  };

  beforeEach(async () => {
    authService = new MockAuthService();
    app.locals.authService = authService;
    app.locals.threadService = mockThreadService;

    // Register and login a user
    await request(app)
      .post("/api/v1/owner")
      .send({
        name: "Test User",
        email: "test@example.com",
        password: "password",
      });

    const response = await request(app)
      .post("/api/v1/authorize")
      .send({
        email: "test@example.com",
        password: "password",
      });

    token = response.body.token;
  });

  test("POST /api/v1/threads/:id/like should like a thread", async () => {
    const mockLikeThread = mockThreadService.likeThread as jest.Mock;
    mockLikeThread.mockResolvedValue(undefined);

    const response = await request(app)
      .post("/api/v1/threads/1/like")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Thread liked successfully");
    expect(mockLikeThread).toHaveBeenCalledWith(1, expect.any(Number));
  });

  test("DELETE /api/v1/threads/:id/like should unlike a thread", async () => {
    const mockUnlikeThread = mockThreadService.unlikeThread as jest.Mock;
    mockUnlikeThread.mockResolvedValue(undefined);

    const response = await request(app)
      .delete("/api/v1/threads/1/like")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Thread unliked successfully");
    expect(mockUnlikeThread).toHaveBeenCalledWith(1, expect.any(Number));
  });

  test("GET /api/v1/threads/:id/like/status should return like status", async () => {
    const mockGetThreadLikeStatus = mockThreadService.getThreadLikeStatus as jest.Mock;
    mockGetThreadLikeStatus.mockResolvedValue(true);

    const response = await request(app)
      .get("/api/v1/threads/1/like/status")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.isLiked).toBe(true);
    expect(mockGetThreadLikeStatus).toHaveBeenCalledWith(1, expect.any(Number));
  });

  test("POST /api/v1/threads/:id/like should return 401 without authentication", async () => {
    const response = await request(app)
      .post("/api/v1/threads/1/like");

    expect(response.status).toBe(401);
    expect(response.body.error).toBe("Access token required");
  });

  test("should handle errors when liking a thread", async () => {
    const mockLikeThread = mockThreadService.likeThread as jest.Mock;
    mockLikeThread.mockRejectedValue(new Error("Database error"));

    const response = await request(app)
      .post("/api/v1/threads/1/like")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(500);
    expect(response.body.error).toBe("Failed to like thread");
  });
});
