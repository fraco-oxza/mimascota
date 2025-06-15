import { petTable, petTypeEnum } from "../models/pet";
import { petOwnerTable, petTable,petTypeEnum } from "../models/pet";
import { NodePgDatabase } from "drizzle-orm/node-postgres/driver";
import { eq } from "drizzle-orm";

export interface PetService {
    createPet(ownerId: number, name: string, birthday: Date, type: (typeof petTypeEnum.enumValues)[number], breed:string, weight: number,chipNumber: string, photoUrl:string): Promise<number>;
    getPetsByOwnerId(ownerId: number): Promise<typeof petTable.$inferSelect[]>;
    getAPetByPetId(petId: number): Promise<typeof petTable.$inferSelect | null>;
    deletePetById(petId: number): Promise<void>
}

export class MockPetService implements PetService {
  private pets: Map<number, {
    ownerId: number;
    name: string;
    birthday: Date;
    type: (typeof petTypeEnum.enumValues)[number];
    breed: string;
    weight: number;
    chipNumber: string;
    photoUrl: string;
  }> = new Map();
  private counter = 1;

  async createPet(
    ownerId: number,
    name: string,
    birthday: Date,
    type: (typeof petTypeEnum.enumValues)[number],
    breed: string,
    weight: number,
    chipNumber: string,
    photoUrl: string
  ): Promise<number> {
    for (const pet of this.pets.values()) {
      if (pet.name === name && pet.chipNumber === chipNumber) {
        throw new Error("Pet already exists");
      }
    }
    const id = this.counter++;
    this.pets.set(id, { ownerId, name, birthday, type, breed, weight, chipNumber, photoUrl });
    return id;
  }
  async getPetsByOwnerId(ownerId: number): Promise<typeof petTable.$inferSelect[]> {
    const pets = [];
    for (const [id, pet] of this.pets.entries()) {
      if (pet.ownerId === ownerId) {
        pets.push({
          id,
          ownerId: pet.ownerId,
          name: pet.name,
          birthday: pet.birthday.toISOString(),
          petType: pet.type,
          breed: pet.breed,
          weight:pet.weight,
          chipNumber: pet.chipNumber,
          photo: pet.photoUrl,
        });
      }
    }
    return pets;
  }
  async getAPetByPetId(petId: number): Promise<typeof petTable.$inferSelect | null> {
    const pet = this.pets.get(petId);
    if (!pet) {
      return null;
    }
    return {
      id: petId,
      ownerId: pet.ownerId,
      name: pet.name,
      birthday: pet.birthday.toISOString(),
      petType: pet.type,
      breed: pet.breed,
      weight: pet.weight,
      chipNumber: pet.chipNumber,
      photo: pet.photoUrl,
    };
  }
  async deletePetById(petId: number): Promise<void> {
    if (!this.pets.has(petId)) {
      throw new Error("Pet not found");
    }
    this.pets.delete(petId); 
  }
}


