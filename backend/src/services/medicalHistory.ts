import { petMedicalHistoryTable } from "../models/medicalHistory";
import { NodePgDatabase } from "drizzle-orm/node-postgres/driver";
import { eq, and } from "drizzle-orm";

export interface medicalHistory{
    createMedicalRegister(petId:number, nombre:string, tipo: string, visitDate: Date, detalles: string):Promise<number>;
    getMedicalHistoryByPetId(petId:number):Promise<typeof petMedicalHistoryTable.$inferSelect[] | null>;
    getOneMedicalHistory(id:number): Promise<typeof petMedicalHistoryTable.$inferSelect | null>;
}

export class medicalHistoryWithPG implements medicalHistory{
    db: NodePgDatabase;
    constructor(db: NodePgDatabase) {
        this.db = db;
    }
    async createMedicalRegister(petId:number,
        nombre: string,      
        tipo: string,   
        visitDate: Date,     
        detalles: string,): Promise<number> {
        const existingMedicalRegister = await this.db
              .select()
              .from(petMedicalHistoryTable)
              .where(eq(petMedicalHistoryTable.detalles,detalles))
              .limit(1);
        
        if (existingMedicalRegister.length > 0) {
              throw new Error("Medical register already exists");
        }
        const register: typeof petMedicalHistoryTable.$inferInsert = {
            petId,
            nombre,
            tipo,
            visitDate:visitDate.toISOString(),
            detalles
        }
        const medicalRegisterId=await this.db
        .insert(petMedicalHistoryTable)
        .values(register)
        .returning({insertedId: petMedicalHistoryTable.id})
        return medicalRegisterId[0].insertedId
    }
    async getMedicalHistoryByPetId(petId: number): Promise<typeof petMedicalHistoryTable.$inferSelect[] | null> {
        const medicalHistories = await this.db
            .select()
            .from(petMedicalHistoryTable)
            .where(eq(petMedicalHistoryTable.petId, petId));
        return medicalHistories.length > 0 ? medicalHistories : null;
    }
    async getOneMedicalHistory(id: number): Promise<(typeof petMedicalHistoryTable.$inferSelect)> {
        const medicalHistory=await this.db
        .select()
        .from(petMedicalHistoryTable)
        .where(eq(petMedicalHistoryTable.id,id))
        return medicalHistory[0];
    }
}

export class mockMedicalHistoryWithPG implements medicalHistory{
    private registers: Map<
    number,
    {
        petId: number,
        nombre: string,
        tipo: string,
        visitDate:Date,
        detalles:string
    }
    > = new Map();
    private counter = 1;
    async createMedicalRegister(petId:number,
        nombre: string,      
        tipo: string,   
        visitDate: Date,     
        detalles: string,): Promise<number> {
        for (const register of this.registers.values()) {
            if (register.detalles===detalles) {
                throw new Error("Medical register already exists");
            }
        }
        const id = this.counter++;
        this.registers.set(id, {
        petId,
        nombre,
        tipo,
        visitDate,
        detalles
        });
        return id;
    }
    async getMedicalHistoryByPetId(petId: number):Promise<typeof petMedicalHistoryTable.$inferSelect[] | null> {
        const register = this.registers.get(petId);
        if (!register) {
            return null;
        }
        const listOfRegisters = [];
        for (const [id, register] of this.registers.entries()) {
            if (register.petId === petId) {
                listOfRegisters.push({
                id,
                petId: register.petId,
                nombre: register.nombre ?? null,
                tipo: register.tipo ?? null,
                visitDate: (register.visitDate instanceof Date
                    ? register.visitDate
                    : new Date(register.visitDate)
                ).toISOString(),
                detalles: register.detalles ?? null
                });
            }
        }
        return listOfRegisters;
    }
    async getOneMedicalHistory(id: number): Promise<typeof petMedicalHistoryTable.$inferSelect | null> {
        const register = this.registers.get(id);
        if (!register) {
            return null;
        }
        return {
            id: id,
            petId: register.petId,
            nombre: register.nombre ?? null,
            tipo: register.tipo ?? null,
            visitDate: (register.visitDate instanceof Date
                ? register.visitDate
                : new Date(register.visitDate)
            ).toISOString(),
            detalles: register.detalles ?? null
        };
    }
}
