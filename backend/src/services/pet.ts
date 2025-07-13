import { petTable, petTypeEnum } from "../models/pet";
import { NodePgDatabase } from "drizzle-orm/node-postgres/driver";
import { eq } from "drizzle-orm";
import { 
  ValidationError, 
  NotFoundError, 
  ConflictError,
  handleDatabaseError 
} from "../types/errors";

export interface PetService {
  createPet(
    ownerId: number,
    name: string,
    birthday: Date | string | null,
    type: (typeof petTypeEnum.enumValues)[number],
    breed: string,
    weight: number,
    chipNumber: string,
    photoUrl: string
  ): Promise<number>;
  getPetsByOwnerId(ownerId: number): Promise<(typeof petTable.$inferSelect)[]>;
  getAPetByPetId(petId: number): Promise<typeof petTable.$inferSelect | null>;
  deletePetById(petId: number): Promise<typeof petTable.$inferSelect | null>;
}

export class PetServiceWithPG implements PetService {
  db: NodePgDatabase;

  constructor(db: NodePgDatabase) {
    this.db = db;
  }
  async createPet(
    ownerId: number,
    name: string,
    birthday: Date | string | null,
    type: (typeof petTypeEnum.enumValues)[number],
    breed: string,
    weight: number,
    chipNumber: string | null, // chipNumber can be null if not provided
    photoUrl: string
  ): Promise<number> {
    // Handle birthday conversion - it could be a string from HTTP request or a Date object
    let birthdayISOString: string | null = null;
    if (birthday) {
      if (typeof birthday === "string") {
        const dateObject = new Date(birthday);
        if (isNaN(dateObject.getTime())) {
          throw new ValidationError("Invalid birthday format");
        }
        birthdayISOString = dateObject.toISOString();
      } else if (birthday instanceof Date) {
        birthdayISOString = birthday.toISOString();
      }
    }

    const pet: typeof petTable.$inferInsert = {
      ownerId,
      name,
      birthday: birthdayISOString,
      petType: type,
      breed,
      weight,
      chipNumber,
      photo: photoUrl,
    };
    
    try {
      const petId = await this.db
        .insert(petTable)
        .values(pet)
        .returning({ insertedId: petTable.id });
      return petId[0].insertedId;
    } catch (error: any) {
      throw handleDatabaseError(error, 'createPet');
    }
  }
  async getPetsByOwnerId(
    ownerId: number
  ): Promise<(typeof petTable.$inferSelect)[]> {
    try {
      const pets = await this.db
        .select()
        .from(petTable)
        .where(eq(petTable.ownerId, ownerId));
      return pets;
    } catch (error: any) {
      throw handleDatabaseError(error, 'getPetsByOwnerId');
    }
  }

  async getAPetByPetId(
    petId: number
  ): Promise<typeof petTable.$inferSelect | null> {
    try {
      const pet = await this.db
        .select()
        .from(petTable)
        .where(eq(petTable.id, petId))
        .limit(1);
      if (pet.length > 0) {
        return pet[0];
      } else {
        return null;
      }
    } catch (error: any) {
      throw handleDatabaseError(error, 'getAPetByPetId');
    }
  }
  async deletePetById(
    petId: number
  ): Promise<typeof petTable.$inferSelect | null> {
    try {
      const pet = await this.db
        .select()
        .from(petTable)
        .where(eq(petTable.id, petId))
        .limit(1);
      if (pet.length === 0) {
        return null;
      }
      await this.db.delete(petTable).where(eq(petTable.id, petId));
      return pet[0];
    } catch (error: any) {
      throw handleDatabaseError(error, 'deletePetById');
    }
  }
}

export class MockPetService implements PetService {
  private pets: Map<
    number,
    {
      ownerId: number;
      name: string;
      birthday: Date | null;
      type: (typeof petTypeEnum.enumValues)[number];
      breed: string;
      weight: number;
      chipNumber: string;
      photoUrl: string;
    }
  > = new Map();
  private counter = 1;
  public _getInternalPetsMap() {
    return this.pets;
  }
  async createPet(
    ownerId: number,
    name: string,
    birthday: Date | string | null,
    type: (typeof petTypeEnum.enumValues)[number],
    breed: string,
    weight: number,
    chipNumber: string,
    photoUrl: string
  ): Promise<number> {
    // Handle birthday conversion for mock service
    let birthdayDate: Date | null = null;
    if (birthday) {
      if (typeof birthday === "string") {
        birthdayDate = new Date(birthday);
        if (isNaN(birthdayDate.getTime())) {
          throw new ValidationError("Invalid birthday format");
        }
      } else if (birthday instanceof Date) {
        birthdayDate = birthday;
      }
    }
    for (const pet of this.pets.values()) {
      if (pet.chipNumber === chipNumber) {
        throw new ConflictError("Pet already exists");
      }
    }
    const id = this.counter++;
    this.pets.set(id, {
      ownerId,
      name,
      birthday: birthdayDate, // Use converted date or null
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
          birthday: pet.birthday
            ? pet.birthday instanceof Date
              ? pet.birthday.toISOString()
              : new Date(pet.birthday).toISOString()
            : null,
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
      birthday: pet.birthday
        ? pet.birthday instanceof Date
          ? pet.birthday.toISOString()
          : new Date(pet.birthday).toISOString()
        : null,
      petType: pet.type,
      breed: pet.breed,
      weight: pet.weight,
      chipNumber: pet.chipNumber,
      photo: pet.photoUrl,
    };
  }

  async deletePetById(
    petId: number
  ): Promise<typeof petTable.$inferSelect | null> {
    const pet = this.pets.get(petId);
    if (!pet) {
      return null;
    }

    this.pets.delete(petId);
    return {
      id: petId,
      ownerId: pet.ownerId,
      name: pet.name,
      birthday: pet.birthday
        ? pet.birthday instanceof Date
          ? pet.birthday.toISOString()
          : new Date(pet.birthday).toISOString()
        : null,
      petType: pet.type,
      breed: pet.breed,
      weight: pet.weight,
      chipNumber: pet.chipNumber,
      photo: pet.photoUrl,
    };
  }
}
