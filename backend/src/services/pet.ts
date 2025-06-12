import { petTable,petTypeEnum } from "../models/pet";
import { NodePgDatabase } from "drizzle-orm/node-postgres/driver";
import { eq } from "drizzle-orm";


export interface PetService {
    createPet(name: string, birthday: Date, type: typeof petTypeEnum, breed:string, chipNumber: string, photoUrl:string): Promise<number>;
}
export class PetService implements PetService {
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
}
