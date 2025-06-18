import request from "supertest";
import { app } from "../services/app";
import { describe, it, beforeEach } from "@jest/globals";
import { MockPetService } from "../services/pet";
import { MockAuthService } from "../services/auth";
import jwt from "jsonwebtoken";

describe("Pet related test", () => {
  let mockAuthService: MockAuthService;
  let mockPetService: MockPetService;
  let token: string;

  beforeEach(async () => {
    mockAuthService = new MockAuthService();
    mockPetService = new MockPetService();

    // Create a user and get token
    await mockAuthService.createUser(
      "test@example.com",
      "password123",
      "Test User"
    );
    token = await mockAuthService.createSession(
      "test@example.com",
      "password123"
    );

    app.locals.authService = mockAuthService;
    app.locals.petService = mockPetService;
  });

  it("Should create a new pet and return the id", async () => {
    const MockAuthService = {
      createUser: jest.fn().mockResolvedValue(1),
      createSession: jest.fn().mockResolvedValue("mocked-session-token"),
      getOwnerProfile: jest.fn().mockResolvedValue({
        id: 321,
        name: "Test Owner",
        email: "testowner@gmail.com",
      }),
      updateOwnerProfile: jest.fn().mockResolvedValue({
        id: 321,
        name: "Test Owner",
        email: "testowner@gmail.com",
      }),
    };
    app.locals.authService = MockAuthService;
    app.locals.petService = new MockPetService();

    const ownerResponse = await request(app)
      .post("/api/v1/owner")
      .send({
        email: "testowner@gmail.com",
        password: "password123",
        name: "Test Owner",
      })
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200)
      .expect("Content-Type", /json/);

    const ownerId = ownerResponse.body.id;
    const mockToken = jwt.sign({ sub: ownerId }, "81fee6c53cb1546d6a80");
    const mockPetService = new MockPetService();
    const response = await request(app)
      .post("/api/v1/pet")
      .set("Authorization", `Bearer ${mockToken}`)
      .send({
        name: "Firulais",
        birthday: "2020-01-01",
        type: "DOG",
        breed: "Labrador",
        weight: 20,
        chipNumber: "1234567890",
        photoUrl: "http://example.com/firulais.jpg",
      })
      .expect(200)
      .expect("Content-Type", /json/);
  });

  it("Should fail when trying to create a pet without name", async () => {
    app.locals.petService = new MockPetService();
    const MockAuthService = {
      createUser: jest.fn().mockResolvedValue(1),
      createSession: jest.fn().mockResolvedValue("mocked-session-token"),
      getOwnerProfile: jest.fn().mockResolvedValue({
        id: 321,
        name: "Test Owner",
        email: "testowner@gmail.com",
      }),
      updateOwnerProfile: jest.fn().mockResolvedValue({
        id: 321,
        name: "Test Owner",
        email: "testowner@gmail.com",
      }),
    };
    app.locals.authService = MockAuthService;
    app.locals.petService = new MockPetService();

    const ownerResponse = await request(app)
      .post("/api/v1/owner")
      .send({
        email: "testowner@gmail.com",
        password: "password123",
        name: "Test Owner",
      })
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200)
      .expect("Content-Type", /json/);

    const ownerId = ownerResponse.body.id;
    const mockToken = jwt.sign({ sub: ownerId }, "81fee6c53cb1546d6a80");
    const response = await request(app)
      .post("/api/v1/pet")
      .set("Authorization", `Bearer ${mockToken}`)
      .send({
        name: "",
        birthday: "2020-01-01",
        type: "DOG",
        breed: "Labrador",
        weight: 20,
        chipNumber: "1234567890",
        photoUrl: "http://example.com/firulais.jpg",
      })
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({
      error: "Name and Type field are required",
    });
  });

  it("Should fail when trying to create a pet with an existing name and chipNumber", async () => {
    app.locals.petService = new MockPetService();
    app.locals.petService = new MockPetService();
    const MockAuthService = {
      createUser: jest.fn().mockResolvedValue(1),
      createSession: jest.fn().mockResolvedValue("mocked-session-token"),
      getOwnerProfile: jest.fn().mockResolvedValue({
        id: 321,
        name: "Test Owner",
        email: "testowner@gmail.com",
      }),
      updateOwnerProfile: jest.fn().mockResolvedValue({
        id: 321,
        name: "Test Owner",
        email: "testowner@gmail.com",
      }),
    };
    app.locals.authService = MockAuthService;
    app.locals.petService = new MockPetService();

    const ownerResponse = await request(app)
      .post("/api/v1/owner")
      .send({
        email: "testowner@gmail.com",
        password: "password123",
        name: "Test Owner",
      })
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200)
      .expect("Content-Type", /json/);

    const ownerId = ownerResponse.body.id;
    const mockToken = jwt.sign({ sub: ownerId }, "81fee6c53cb1546d6a80");
    await request(app)
      .post("/api/v1/pet")
      .set("Authorization", `Bearer ${mockToken}`)
      .send({
        name: "Firulais",
        birthday: "2020-01-01",
        type: "DOG",
        breed: "Labrador",
        weight: 20,
        chipNumber: "1234567890",
        photoUrl: "http://example.com/firulais.jpg",
      });

    const response = await request(app)
      .post("/api/v1/pet")
      .set("Authorization", `Bearer ${mockToken}`)
      .send({
        name: "Firulais",
        birthday: "2020-01-01",
        type: "DOG",
        breed: "Labrador",
        weight: 20,
        chipNumber: "1234567890",
        photoUrl: "http://example.com/firulais.jpg",
      })
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({
      error: "Pet already exists",
    });
  });
});

describe("GET /api/v1/pets", () => {
  // mockAuthService, mockPetService and token are from the top-level "Pet related test" describe block
  // The user "test@example.com" created in the top-level beforeEach has ownerId = 1
  // The 'token' is for user with ownerId = 1

  beforeEach(async () => {
    // Ensure petService is set for this describe block, using the instance from parent scope
    app.locals.petService = mockPetService;
    // Clear any pets from previous tests in this describe block
    mockPetService._getInternalPetsMap().clear();
  });

  it("should return pets for the authenticated user when no ownerId is in the body", async () => {
    // Add pets for ownerId = 1 (authenticated user)
    await mockPetService.createPet(
      1, // ownerId
      "Buddy",
      "2020-01-01",
      "DOG",
      "Golden Retriever",
      30,
      "chip123",
      "http://example.com/buddy.jpg"
    );
    await mockPetService.createPet(
      1, // ownerId
      "Lucy",
      "2019-05-10",
      "CAT",
      "Siamese",
      5,
      "chip456",
      "http://example.com/lucy.jpg"
    );
    // Add a pet for another owner to ensure filtering works
    await mockPetService.createPet(
      2, // ownerId
      "Charlie",
      "2021-08-20",
      "DOG",
      "Poodle",
      8,
      "chip789",
      "http://example.com/charlie.jpg"
    );

    const response = await request(app)
      .get("/api/v1/pets")
      .set("Authorization", `Bearer ${token}`) // token for user 1
      .expect(200)
      .expect("Content-Type", /json/);

    expect(response.body).toHaveLength(2);
    expect(response.body[0].name).toBe("Buddy");
    expect(response.body[0].ownerId).toBe(1);
    expect(response.body[1].name).toBe("Lucy");
    expect(response.body[1].ownerId).toBe(1);
  });

  it("should return pets for ownerId provided in body when it matches authenticated user", async () => {
    await mockPetService.createPet(
      1,
      "Max",
      "2022-03-15",
      "DOG",
      "Beagle",
      12,
      "chipMax",
      "http://example.com/max.jpg"
    );

    const response = await request(app)
      .get("/api/v1/pets")
      .set("Authorization", `Bearer ${token}`) // user 1
      .send({ ownerId: 1 })
      .expect(200)
      .expect("Content-Type", /json/);

    expect(response.body).toHaveLength(1);
    expect(response.body[0].name).toBe("Max");
    expect(response.body[0].ownerId).toBe(1);
  });

  it("should return 403 if ownerId in body does not match authenticated user", async () => {
    const response = await request(app)
      .get("/api/v1/pets")
      .set("Authorization", `Bearer ${token}`) // user 1
      .send({ ownerId: 2 }) // requesting pets for user 2
      .expect(403)
      .expect("Content-Type", /json/);

    expect(response.body.error).toBe(
      "Forbidden: Provided ownerId does not match session ownerId"
    );
  });

  it("should return 401 if user is not authenticated and no ownerId in body", async () => {
    const response = await request(app)
      .get("/api/v1/pets")
      .expect(401)
      .expect("Content-Type", /json/);

    expect(response.body.error).toBe("Unauthorized: User session not found");
  });

  it("should return 401 if user is not authenticated even if ownerId is in body", async () => {
    const response = await request(app)
      .get("/api/v1/pets")
      .send({ ownerId: 1 })
      .expect(401)
      .expect("Content-Type", /json/);

    expect(response.body.error).toBe("Unauthorized: User session not found");
  });

  it("should return 400 if ownerId in body is not a number", async () => {
    const response = await request(app)
      .get("/api/v1/pets")
      .set("Authorization", `Bearer ${token}`) // user 1
      .send({ ownerId: "not-a-number" })
      .expect(400)
      .expect("Content-Type", /json/);

    expect(response.body.error).toBe("Invalid ownerId format in body");
  });

  it("should return 404 if no pets are found for the authenticated user (no ownerId in body)", async () => {
    // No pets added for user 1
    const response = await request(app)
      .get("/api/v1/pets")
      .set("Authorization", `Bearer ${token}`) // user 1
      .expect(404)
      .expect("Content-Type", /json/);

    expect(response.body.message).toBe("No pets found for this owner");
  });

  it("should return 404 if no pets are found for the ownerId provided in body", async () => {
    // No pets added for user 1
    const response = await request(app)
      .get("/api/v1/pets")
      .set("Authorization", `Bearer ${token}`) // user 1
      .send({ ownerId: 1 })
      .expect(404)
      .expect("Content-Type", /json/);

    expect(response.body.message).toBe("No pets found for this owner");
  });
});
describe("get a pet by ID", () => {
  it("GET api/vi/pet/petId > should return one pet for a given ID", async () => {
    app.locals.petService = new MockPetService();
    const MockAuthService = {
      createUser: jest.fn().mockResolvedValue(1),
      createSession: jest.fn().mockResolvedValue("mocked-session-token"),
      getOwnerProfile: jest.fn().mockResolvedValue({
        id: 321,
        name: "Test Owner",
        email: "testowner@gmail.com",
      }),
      updateOwnerProfile: jest.fn().mockResolvedValue({
        id: 321,
        name: "Test Owner",
        email: "testowner@gmail.com",
      }),
    };
    app.locals.authService = MockAuthService;
    const ownerResponse = await request(app)
      .post("/api/v1/owner")
      .send({
        email: "testowner@gmail.com",
        password: "password123",
        name: "Test Owner",
      })
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200)
      .expect("Content-Type", /json/);

    const ownerId = ownerResponse.body.id;
    const mockToken = jwt.sign({ sub: ownerId }, "81fee6c53cb1546d6a80");
    const postResponse = await request(app)
      .post("/api/v1/pet")
      .set("Authorization", `Bearer ${mockToken}`)
      .send({
        name: "Firulais",
        birthday: "2020-01-01",
        type: "DOG",
        breed: "Labrador",
        weight: 20,
        chipNumber: "1234567890",
        photoUrl: "http://example.com/firulais.jpg",
      });
    const postResponse2 = await request(app)
      .post("/api/v1/pet")
      .set("Authorization", `Bearer ${mockToken}`)
      .send({
        name: "Buddy",
        birthday: "2021-02-15",
        type: "DOG",
        breed: "NA",
        weight: 3,
        chipNumber: "1234",
        photoUrl: "http://example.com/buddy.jpg",
      });
    const petId = postResponse2.body.id;
    const response = await request(app)
      .get(`/api/v1/pet/${petId}`)
      .set("Authorization", `Bearer ${mockToken}`)
      .expect(200)
      .expect("Content-Type", /json/);
  });

  it("GET api/vi/pet/ownerId/pet/ > should return error", async () => {
    app.locals.petService = new MockPetService();
    const MockAuthService = {
      createUser: jest.fn().mockResolvedValue(1),
      createSession: jest.fn().mockResolvedValue("mocked-session-token"),
      getOwnerProfile: jest.fn().mockResolvedValue({
        id: 321,
        name: "Test Owner",
        email: "testowner@gmail.com",
      }),
      updateOwnerProfile: jest.fn().mockResolvedValue({
        id: 321,
        name: "Test Owner",
        email: "testowner@gmail.com",
      }),
    };
    app.locals.authService = MockAuthService;
    const ownerResponse = await request(app)
      .post("/api/v1/owner")
      .send({
        email: "testowner@gmail.com",
        password: "password123",
        name: "Test Owner",
      })
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200)
      .expect("Content-Type", /json/);

    const ownerId = ownerResponse.body.id;
    const mockToken = jwt.sign({ sub: ownerId }, "81fee6c53cb1546d6a80");
    const postResponse = await request(app)
      .post("/api/v1/pet")
      .set("Authorization", `Bearer ${mockToken}`)
      .send({
        name: "Firulais",
        birthday: "2020-01-01",
        type: "DOG",
        breed: "Labrador",
        weight: 20,
        chipNumber: "1234567890",
        photoUrl: "http://example.com/firulais.jpg",
      });
    const postResponse2 = await request(app)
      .post("/api/v1/pet")
      .set("Authorization", `Bearer ${mockToken}`)
      .send({
        name: "Milo",
        birthday: "2021-02-15",
        type: "CAT",
        breed: "Siamese",
        weight: 2,
        chipNumber: "456",
        photoUrl: "http://example.com/milo.jpg",
      });
    const response = await request(app)
      .get("/api/v1/pet/555")
      .set("Authorization", `Bearer ${mockToken}`)
      .expect(404)
      .expect("Content-Type", /json/);
  });
});
describe("delete pet by ID", () => {
  let mockAuthService: MockAuthService;
  let mockPetService: MockPetService;

  beforeEach(() => {
    mockAuthService = new MockAuthService();
    mockPetService = new MockPetService();

    app.locals.authService = mockAuthService;
    app.locals.petService = mockPetService;
  });

  it("should delete a pet by ID", async () => {
    app.locals.petService = new MockPetService();
    const MockAuthService = {
      createUser: jest.fn().mockResolvedValue(1),
      createSession: jest.fn().mockResolvedValue("mocked-session-token"),
      getOwnerProfile: jest.fn().mockResolvedValue({
        id: 321,
        name: "Test Owner",
        email: "testowner@gmail.com",
      }),
      updateOwnerProfile: jest.fn().mockResolvedValue({
        id: 321,
        name: "Test Owner",
        email: "testowner@gmail.com",
      }),
    };
    app.locals.authService = MockAuthService;
    const ownerResponse = await request(app)
      .post("/api/v1/owner")
      .send({
        email: "testowner@gmail.com",
        password: "password123",
        name: "Test Owner",
      })
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200)
      .expect("Content-Type", /json/);

    const ownerId = ownerResponse.body.id;
    const mockToken = jwt.sign({ sub: ownerId }, "81fee6c53cb1546d6a80");
    const postResponse = await request(app)
      .post("/api/v1/pet")
      .set("Authorization", `Bearer ${mockToken}`)
      .send({
        name: "Firulais",
        birthday: "2020-01-01",
        type: "DOG",
        breed: "Labrador",
        weight: 20,
        chipNumber: "1234567890",
        photoUrl: "http://example.com/firulais.jpg",
      });
    const response = await request(app)
      .delete(`/api/v1/pet/${postResponse.body.id}`)
      .set("Authorization", `Bearer ${mockToken}`)
      .expect(200)
      .expect("Content-Type", /json/);
  });

  it("should return an error if the pet does not exist", async () => {
    app.locals.petService = new MockPetService();
    const MockAuthService = {
      createUser: jest.fn().mockResolvedValue(1),
      createSession: jest.fn().mockResolvedValue("mocked-session-token"),
      getOwnerProfile: jest.fn().mockResolvedValue({
        id: 321,
        name: "Test Owner",
        email: "testowner@gmail.com",
      }),
      updateOwnerProfile: jest.fn().mockResolvedValue({
        id: 321,
        name: "Test Owner",
        email: "testowner@gmail.com",
      }),
    };
    app.locals.authService = MockAuthService;
    const ownerResponse = await request(app)
      .post("/api/v1/owner")
      .send({
        email: "testowner@gmail.com",
        password: "password123",
        name: "Test Owner",
      })
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200)
      .expect("Content-Type", /json/);

    const ownerId = ownerResponse.body.id;
    const mockToken = jwt.sign({ sub: ownerId }, "81fee6c53cb1546d6a80");
    const postResponse = await request(app)
      .post("/api/v1/pet")
      .set("Authorization", `Bearer ${mockToken}`)
      .send({
        name: "Firulais",
        birthday: "2020-01-01",
        type: "DOG",
        breed: "Labrador",
        weight: 20,
        chipNumber: "1234567890",
        photoUrl: "http://example.com/firulais.jpg",
      });
    const response = await request(app)
      .delete("/api/v1/pet/999")
      .set("Authorization", `Bearer ${mockToken}`)
      .expect(404)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({
      error: "Pet not found",
    });
  });
});
