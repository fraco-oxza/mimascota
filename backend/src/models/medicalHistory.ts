import { pgTable, integer, text, date } from "drizzle-orm/pg-core";
import {petTable} from "../models/pet"
export const petMedicalHistoryTable = pgTable("pet_medical_history", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  petId: integer().notNull().references(() => petTable.id, { onDelete: "cascade" }),
  nombre: text(),      
  tipo: text(),   
  visitDate: date(),     
  detalles: text(),    
});