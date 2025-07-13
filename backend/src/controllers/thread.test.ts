import request from "supertest";
import { app } from "../services/app";
import { MockAuthService } from "../services/auth";
import { ThreadService } from "../services/thread";

describe("Thread API", () => {
  let authService: MockAuthService;
  let token: string;

  const mockThreadService: ThreadService = {
    getThreads: jest.fn(),
    getThreadById: jest.fn(),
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
    await authService.createUser("test@test.com", "password", "test");
    token = await authService.createSession("test@test.com", "password");
  });

  it("should get all threads", async () => {
    (mockThreadService.getThreads as jest.Mock).mockResolvedValueOnce([]);
    const res = await request(app)
      .get("/api/v1/threads")
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toEqual(200);
    expect(mockThreadService.getThreads).toHaveBeenCalled();
  });

  it("should create a thread", async () => {
    const thread = {
      title: "test",
      description: "test",
      threadType: "General",
    };
    (mockThreadService.createThread as jest.Mock).mockResolvedValueOnce(thread);
    const res = await request(app)
      .post("/api/v1/threads")
      .set("Authorization", `Bearer ${token}`)
      .send(thread);
    expect(res.statusCode).toEqual(201);
    expect(mockThreadService.createThread).toHaveBeenCalledWith({
      ...thread,
      ownerId: 321,
    });
  });

  it("should get thread responses", async () => {
    (mockThreadService.getThreadResponses as jest.Mock).mockResolvedValueOnce(
      []
    );
    const res = await request(app)
      .get("/api/v1/threads/1/responses")
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toEqual(200);
    expect(mockThreadService.getThreadResponses).toHaveBeenCalledWith(1);
  });

  it("should create a response", async () => {
    const response = { text: "test" };
    (mockThreadService.createResponse as jest.Mock).mockResolvedValueOnce(
      response
    );
    const res = await request(app)
      .post("/api/v1/threads/1/responses")
      .set("Authorization", `Bearer ${token}`)
      .send(response);
    expect(res.statusCode).toEqual(201);
    expect(mockThreadService.createResponse).toHaveBeenCalledWith(
      1,
      "test",
      321
    );
  });

  // Test for getThreadById
  describe("GET /api/v1/threads/:id", () => {
    it("should get a specific thread", async () => {
      const mockThread = {
        id: 1,
        title: "Test Thread",
        description: "Test Description",
        createdAt: new Date("2025-07-13T01:25:30.945Z"),
        ownerId: 1,
        threadType: "General",
        ownerName: "Test User",
        likeCount: 5,
        threadCountResponses: 3,
      };

      (mockThreadService.getThreadById as jest.Mock).mockResolvedValue(mockThread);

      const response = await request(app)
        .get("/api/v1/threads/1")
        .set("Authorization", `Bearer ${token}`)
        .expect(200)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({
        ...mockThread,
        createdAt: mockThread.createdAt.toISOString(),
      });
      expect(mockThreadService.getThreadById).toHaveBeenCalledWith(1);
    });

    it("should return 404 when thread not found", async () => {
      (mockThreadService.getThreadById as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .get("/api/v1/threads/999")
        .set("Authorization", `Bearer ${token}`)
        .expect(404)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({ error: "Thread not found" });
      expect(mockThreadService.getThreadById).toHaveBeenCalledWith(999);
    });

    it("should return 500 when service throws error", async () => {
      (mockThreadService.getThreadById as jest.Mock).mockRejectedValue(new Error("Database error"));

      await request(app)
        .get("/api/v1/threads/1")
        .set("Authorization", `Bearer ${token}`)
        .expect(500)
        .expect("Content-Type", /json/);

      expect(mockThreadService.getThreadById).toHaveBeenCalledWith(1);
    });
  });
});
