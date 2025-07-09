import { MockPetService } from "../services/pet";
import { describe, it, expect } from "@jest/globals";

describe("Pet Service Birthday String Conversion", () => {
  let petService: MockPetService;

  beforeEach(() => {
    petService = new MockPetService();
  });

  it("Should handle birthday as ISO string format", async () => {
    const result = await petService.createPet(
      1,
      "TestPet",
      "2022-06-15T00:00:00.000Z",
      "DOG",
      "Labrador",
      25,
      "TEST123",
      "http://example.com/photo.jpg"
    );
    
    expect(result).toBe(1);
    
    const pets = petService._getInternalPetsMap();
    const pet = pets.get(1);
    expect(pet).toBeDefined();
    expect(pet?.name).toBe("TestPet");
    expect(pet?.birthday.toISOString()).toBe("2022-06-15T00:00:00.000Z");
  });

  it("Should handle birthday as simple date string", async () => {
    const result = await petService.createPet(
      1,
      "TestPet2",
      "2023-03-10",
      "CAT",
      "Persian",
      5,
      "TEST456",
      "http://example.com/photo2.jpg"
    );
    
    expect(result).toBe(1);
    
    const pets = petService._getInternalPetsMap();
    const pet = pets.get(1);
    expect(pet).toBeDefined();
    expect(pet?.name).toBe("TestPet2");
    expect(pet?.birthday.toISOString()).toBe("2023-03-10T00:00:00.000Z");
  });

  it("Should handle null birthday", async () => {
    const result = await petService.createPet(
      1,
      "TestPet3",
      null,
      "BIRD",
      "Canary",
      0.1,
      "TEST789",
      "http://example.com/photo3.jpg"
    );
    
    expect(result).toBe(1);
    
    const pets = petService._getInternalPetsMap();
    const pet = pets.get(1);
    expect(pet).toBeDefined();
    expect(pet?.name).toBe("TestPet3");
    // Since we use fallback to current date for null, just check it's a valid date
    expect(pet?.birthday).toBeInstanceOf(Date);
  });

  it("Should throw error for invalid birthday format", async () => {
    await expect(
      petService.createPet(
        1,
        "TestPet4",
        "invalid-date-format",
        "DOG",
        "Beagle",
        15,
        "TEST999",
        "http://example.com/photo4.jpg"
      )
    ).rejects.toThrow("Invalid birthday format");
  });

  it("Should handle Date object birthday", async () => {
    const testDate = new Date("2021-12-25");
    const result = await petService.createPet(
      1,
      "TestPet5",
      testDate,
      "CAT",
      "Siamese",
      4,
      "TESTDATE",
      "http://example.com/photo5.jpg"
    );
    
    expect(result).toBe(1);
    
    const pets = petService._getInternalPetsMap();
    const pet = pets.get(1);
    expect(pet).toBeDefined();
    expect(pet?.name).toBe("TestPet5");
    expect(pet?.birthday.toISOString()).toBe("2021-12-25T00:00:00.000Z");
  });
});
