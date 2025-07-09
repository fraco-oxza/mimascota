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
        petType: "DOG",
        breed: "Labrador",
        weight: 20,
        chipNumber: "1234567890",
        photo: "http://example.com/firulais.jpg",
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
        petType: "DOG",
        breed: "Labrador",
        weight: 20,
        chipNumber: "1234567890",
        photo: "http://example.com/firulais.jpg",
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
        petType: "DOG",
        breed: "Labrador",
        weight: 20,
        chipNumber: "1234567890",
        photo: "http://example.com/firulais.jpg",
      });

    const response = await request(app)
      .post("/api/v1/pet")
      .set("Authorization", `Bearer ${mockToken}`)
      .send({
        name: "Firulais",
        birthday: "2020-01-01",
        petType: "DOG",
        breed: "Labrador",
        weight: 20,
        chipNumber: "1234567890",
        photo: "http://example.com/firulais.jpg",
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
  let mockAuthService: MockAuthService;
  let mockPetService: MockPetService;

  beforeEach(() => {
    mockAuthService = new MockAuthService();
    mockPetService = new MockPetService();

    app.locals.authService = mockAuthService;
  });

  it("GET /api/v1/pets › should return all pets for a given owner", async () => {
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
        petType: "DOG",
        breed: "Labrador",
        weight: 20,
        chipNumber: "1234567890",
        photo: "http://example.com/firulais.jpg",
      });
    const postResponse2 = await request(app)
      .post("/api/v1/pet")
      .set("Authorization", `Bearer ${mockToken}`)
      .send({
        name: "Milo",
        birthday: "2021-02-15",
        petType: "CAT",
        breed: "Siamese",
        weight: 2,
        chipNumber: "456",
        photo: "http://example.com/milo.jpg",
      });

    const response = await request(app)
      .get("/api/v1/pets")
      .set("Authorization", `Bearer ${mockToken}`)
      .expect(200)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual([
      {
        ownerId: 1,
        id: 1,
        name: "Firulais",
        birthday: "2020-01-01T00:00:00.000Z",
        petType: "DOG",
        breed: "Labrador",
        weight: 20,
        chipNumber: "1234567890",
        photo: "http://example.com/firulais.jpg",
      },
      {
        ownerId: 1,
        id: 2,
        name: "Milo",
        birthday: "2021-02-15T00:00:00.000Z",
        petType: "CAT",
        breed: "Siamese",
        weight: 2,
        chipNumber: "456",
        photo: "http://example.com/milo.jpg",
      },
    ]);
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
        petType: "DOG",
        breed: "Labrador",
        weight: 20,
        chipNumber: "1234567890",
        photo: "http://example.com/firulais.jpg",
      });
    const postResponse2 = await request(app)
      .post("/api/v1/pet")
      .set("Authorization", `Bearer ${mockToken}`)
      .send({
        name: "Buddy",
        birthday: "2021-02-15",
        petType: "DOG",
        breed: "NA",
        weight: 3,
        chipNumber: "1234",
        photo: "http://example.com/buddy.jpg",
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
        petType: "DOG",
        breed: "Labrador",
        weight: 20,
        chipNumber: "1234567890",
        photo: "http://example.com/firulais.jpg",
      });
    const postResponse2 = await request(app)
      .post("/api/v1/pet")
      .set("Authorization", `Bearer ${mockToken}`)
      .send({
        name: "Milo",
        birthday: "2021-02-15",
        petType: "CAT",
        breed: "Siamese",
        weight: 2,
        chipNumber: "456",
        photo: "http://example.com/milo.jpg",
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
        petType: "DOG",
        breed: "Labrador",
        weight: 20,
        chipNumber: "1234567890",
        photo: "http://example.com/firulais.jpg",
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
        petType: "DOG",
        breed: "Labrador",
        weight: 20,
        chipNumber: "1234567890",
        photo: "http://example.com/firulais.jpg",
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
// Tests for birthday string conversion fix
it("Should create a pet with birthday as string (ISO format)", async () => {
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
      name: "BirthdayTestPet",
      birthday: "2022-06-15T00:00:00.000Z", // ISO string format
      petType: "CAT",
      breed: "Persian",
      weight: 5,
      chipNumber: "TEST123456",
      photo: "http://example.com/cat.jpg",
    })
    .expect(200)
    .expect("Content-Type", /json/);

  expect(response.body.id).toBeDefined();
  expect(response.body.name).toBe("BirthdayTestPet");
  expect(response.body.birthday).toBe("2022-06-15T00:00:00.000Z");
});

it("Should create a pet with birthday as string (simple date format)", async () => {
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
      name: "SimpleDatePet",
      birthday: "2023-03-10", // Simple date format
      petType: "DOG",
      breed: "Golden Retriever",
      weight: 25,
      chipNumber: "SIMPLE123",
      photo: "http://example.com/dog.jpg",
    })
    .expect(200)
    .expect("Content-Type", /json/);

  expect(response.body.id).toBeDefined();
  expect(response.body.name).toBe("SimpleDatePet");
  expect(response.body.birthday).toBe("2023-03-10T00:00:00.000Z");
});

it("Should handle null birthday correctly", async () => {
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
      name: "NoBirthdayPet",
      birthday: null, // Null birthday
      petType: "BIRD",
      breed: "Canary",
      weight: 0.1,
      chipNumber: "NULL123",
      photo: "http://example.com/bird.jpg",
    })
    .expect(200)
    .expect("Content-Type", /json/);

  expect(response.body.id).toBeDefined();
  expect(response.body.name).toBe("NoBirthdayPet");
  expect(response.body.birthday).toBeNull();
});

it("Should reject invalid birthday format", async () => {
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
      name: "InvalidDatePet",
      birthday: "invalid-date-format", // Invalid date format
      petType: "CAT",
      breed: "Siamese",
      weight: 4,
      chipNumber: "INVALID123",
      photo: "http://example.com/cat2.jpg",
    })
    .expect(400); // Should return 400 due to invalid date format

  expect(response.body.error).toBe("Invalid birthday format");
});
