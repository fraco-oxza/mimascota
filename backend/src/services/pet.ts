import { petTable, petTypeEnum } from "../models/pet";
import { NodePgDatabase } from "drizzle-orm/node-postgres/driver";
import { eq, and } from "drizzle-orm";

export interface PetService {
  createPet(
    ownerId: number,
    name: string,
    birthday: Date,
    type: (typeof petTypeEnum.enumValues)[number],
    breed: string,
    weight: number,
    chipNumber: string,
    photoUrl: string
  ): Promise<number>;
  getPetsByOwnerId(ownerId: number): Promise<(typeof petTable.$inferSelect)[]>;
  getAPetByPetId(petId: number): Promise<typeof petTable.$inferSelect | null>;
  deletePetById(petId: number): Promise<boolean>;
}

export class PetServiceWithPG implements PetService {
  db: NodePgDatabase;

  constructor(db: NodePgDatabase) {
    this.db = db;
  }
  async createPet(
    ownerId: number,
    name: string,
    birthday: Date | null,
    type: (typeof petTypeEnum.enumValues)[number],
    breed: string | null,
    weight: number | null,
    chipNumber: string | null,
    photoUrl: string | null
  ): Promise<number> {
    try {
      const pet: typeof petTable.$inferInsert = {
        ownerId,
        name,
        birthday: birthday?.toISOString(),
        petType: type,
        breed,
        weight,
        chipNumber,
        photo: photoUrl,
      };

      const petId = await this.db
        .insert(petTable)
        .values(pet)
        .returning({ insertedId: petTable.id });
      return petId[0].insertedId;
    } catch (error: any) {
      if (error.code === "23505") {
        throw new Error("Pet already exists");
      } else {
        console.error("Error creating pet:", error);
        throw new Error("Internal server error");
      }
    }
  }
  async getPetsByOwnerId(
    ownerId: number
  ): Promise<(typeof petTable.$inferSelect)[]> {
    const pets = await this.db
      .select()
      .from(petTable)
      .where(eq(petTable.ownerId, ownerId));
    return pets;
  }

  async getAPetByPetId(
    petId: number
  ): Promise<typeof petTable.$inferSelect | null> {
    const pet = await this.db
      .select()
      .from(petTable)
      .where(eq(petTable.id, petId))
      .limit(1);
    if (pet.length > 0) {
      return pet[0];
    } else {
      throw new Error("Pet not found");
    }
  }
  async deletePetById(petId: number): Promise<boolean> {
    const pet = await this.db
      .select()
      .from(petTable)
      .where(eq(petTable.id, petId))
      .limit(1);
    if (pet.length === 0) {
      return false;
    }
    await this.db.delete(petTable).where(eq(petTable.id, petId));
    return true;
  }
}

export class MockPetService implements PetService {
  private pets: Map<
    number,
    {
      ownerId: number;
      name: string;
      birthday: Date;
      type: (typeof petTypeEnum.enumValues)[number];
      breed: string;
      weight: number;
      chipNumber: string;
      photoUrl: string;
    }
  > = new Map();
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
    this.pets.set(id, {
      ownerId,
      name,
      birthday,
      type,
      breed,
      weight,
      chipNumber,
      photoUrl,
    });
    return id;
  }
  async getPetsByOwnerId(
    ownerId: number
  ): Promise<(typeof petTable.$inferSelect)[]> {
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
          weight: pet.weight,
          chipNumber: pet.chipNumber,
          photo: pet.photoUrl,
        });
      }
    }
    return pets;
  }
  async getAPetByPetId(
    petId: number
  ): Promise<typeof petTable.$inferSelect | null> {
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

  async deletePetById(petId: number): Promise<boolean> {
    if (!this.pets.has(petId)) {
      return false;
    }

    this.pets.delete(petId);
    return true;
  }
}
