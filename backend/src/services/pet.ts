import { petTable,petTypeEnum } from "../models/pet";
import { NodePgDatabase } from "drizzle-orm/node-postgres/driver";


export interface PetService {
    createPet(name: string, birthday: Date, type: (typeof petTypeEnum.enumValues)[number], breed:string, chipNumber: string, photoUrl:string): Promise<number>;
}
export class PetServiceId implements PetService {
    db: NodePgDatabase;
    constructor(db: NodePgDatabase) {
        this.db = db;
    }
    async createPet(
        name: string,
        birthday: Date,
        type: typeof petTypeEnum.enumValues[number],
        breed:string,
        chipNumber: string,
        photoUrl:string): Promise<number> {
        const pet: typeof petTable.$inferInsert={
            name,
            birthday: birthday.toISOString(),
            petType: type,
            breed,
            chipNumber,
            photo: photoUrl,
        };
        const result = await this.db.insert(petTable).values(pet).returning({id: petTable.id});
        if (result.length === 0) {
            throw new Error("Failed to create pet");
        }
        return result[0].id;
    }
}export class MockPetService implements PetService {
  private pets: Map<number, {
    name: string;
    birthday: Date;
    type: (typeof petTypeEnum.enumValues)[number];
    breed: string;
    chipNumber: string;
    photoUrl: string;
  }> = new Map();
  private counter = 1;


  async createPet(
    name: string,
    birthday: Date,
    type: (typeof petTypeEnum.enumValues)[number],
    breed: string,
    chipNumber: string,
    photoUrl: string
  ): Promise<number> {
    for (const pet of this.pets.values()) {
      if (pet.name === name || pet.chipNumber === chipNumber) {
        throw new Error("Pet already exists");
      }
    }
    const id = this.counter++;
    this.pets.set(id, { name, birthday, type, breed, chipNumber, photoUrl });
    return id;
  }
}

