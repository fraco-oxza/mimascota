import { petTable,petTypeEnum } from "../models/pet";
import { NodePgDatabase } from "drizzle-orm/node-postgres/driver";
import { eq } from "drizzle-orm";


export interface PetService {
    createPet(name: string, birthday: Date, type: typeof petTypeEnum, breed:string, chipNumber: string, photoUtl:string): Promise<number>;
}
export class PetService implements PetService {
    db: NodePgDatabase;
    constructor(db: NodePgDatabase) {
        this.db = db;
    }
    async createPet(
        name: string,
        birthday: Date,
        type: typeof petTypeEnum,
        breed:string,
        chipNumber: string,
        photoUtl:string): Promise<number> {
        const pet: typeof petTable.$inferInsert={
            name,
            birthday,
            type,
            breed,
            chipNumber,
            photoUtl,
        };
    }
}
