import request from "supertest";
import { app } from "../services/app";
import { describe, it, beforeEach } from "@jest/globals";
import { MockPetService } from "../services/pet";
import { MockAuthService } from "../services/auth";

describe("Pet related test", () => {
  let mockAuthService: MockAuthService;
  let mockPetService: MockPetService;
  let token: string;

  beforeEach(async () => {
    mockAuthService = new MockAuthService();
    mockPetService = new MockPetService();
    
    // Create a user and get token
    await mockAuthService.createUser("test@example.com", "password123", "Test User");
    token = await mockAuthService.createSession("test@example.com", "password123");
    
    app.locals.authService = mockAuthService;
    app.locals.petService = mockPetService;
  });

  it("Should create a new pet and return the id", async () => {
    const response = await request(app)
      .post("/api/v1/pet")
      .set("Authorization", `Bearer ${token}`)
      .send({
        ownerId: 321,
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
      .expect(200)
      .expect("Content-Type", /json/);
  });

  it("Should fail when trying to create a pet without name", async () => {
    const response = await request(app)
      .post("/api/v1/pet")
      .set("Authorization", `Bearer ${token}`)
      .send({
        ownerId: 321,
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
      error: "name and type field are required",
    });
  });

  it("Should fail when trying to create a pet with an existing name and chipNumber", async () => {
    await request(app).post("/api/v1/pet")
      .set("Authorization", `Bearer ${token}`)
      .send({
        ownerId: 321,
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
      .set("Authorization", `Bearer ${token}`)
      .send({
        ownerId: 321,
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
  let mockAuthService: MockAuthService;
  let mockPetService: MockPetService;

  beforeEach(() => {
    mockAuthService = new MockAuthService();
    mockPetService = new MockPetService();
    
    app.locals.authService = mockAuthService;
    app.locals.petService = mockPetService;
  });

  it("GET /api/v1/pets › should return all pets for a given owner", async () => {
    await mockPetService.createPet(
      321,
      "Firulais",
      new Date("2020-01-01"),
      "DOG",
      "Labrador",
      20,
      "1234567890",
      "http://example.com/firulais.jpg"
    );
    await mockPetService.createPet(
      321,
      "Milo",
      new Date("2021-02-15"),
      "CAT",
      "Siamese",
      2,
      "456",
      "http://example.com/milo.jpg"
    );

    const response = await request(app)
      .get("/api/v1/pets/321")
      .expect(200)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual([
      {
        ownerId: 321,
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
        ownerId: 321,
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
  let mockAuthService: MockAuthService;
  let mockPetService: MockPetService;

  beforeEach(() => {
    mockAuthService = new MockAuthService();
    mockPetService = new MockPetService();
    
    app.locals.authService = mockAuthService;
    app.locals.petService = mockPetService;
  });

  it("GET api/vi/pet/ownerId/pet/petId > should return one pet for a given ID", async () => {
    const petId1 = await mockPetService.createPet(
      321,
      "Firulais",
      new Date("2020-01-01"),
      "DOG",
      "Labrador",
      20,
      "1234567890",
      "http://example.com/firulais.jpg"
    );
    const petId2 = await mockPetService.createPet(
      321,
      "Milo",
      new Date("2021-02-15"),
      "CAT",
      "Siamese",
      2,
      "456",
      "http://example.com/milo.jpg"
    );
    
    const response = await request(app)
      .get(`/api/v1/pets/321/pet/${petId2}`)
      .expect(200)
      .expect("Content-Type", /json/);
  });

  it("GET api/vi/pet/ownerId/pet/ > should return error", async () => {
    await mockPetService.createPet(
      321,
      "Firulais",
      new Date("2020-01-01"),
      "DOG",
      "Labrador",
      20,
      "1234567890",
      "http://example.com/firulais.jpg"
    );
    await mockPetService.createPet(
      321,
      "Milo",
      new Date("2021-02-15"),
      "CAT",
      "Siamese",
      2,
      "456",
      "http://example.com/milo.jpg"
    );
    
    const response = await request(app)
      .get("/api/v1/pets/321/pet/555")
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
    const petId = await mockPetService.createPet(
      321,
      "Milo",
      new Date("2021-02-15"),
      "CAT",
      "Siamese",
      2,
      "456",
      "http://example.com/milo.jpg"
    );
    
    const response = await request(app)
      .delete(`/api/v1/pets/321/pet/${petId}`)
      .expect(200)
      .expect("Content-Type", /json/);
  });

  it("should return an error if the pet does not exist", async () => {
    const response = await request(app)
      .delete("/api/v1/pets/321/pet/999")
      .expect(404)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({
      error: "Pet not found",
    });
  });
});
