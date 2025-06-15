import {
  integer,
  pgTable,
  doublePrecision,
  text,
  date,
  pgEnum,
  primaryKey,
} from "drizzle-orm/pg-core";
import { ownerTable } from "./owner";

export const petTypeEnum = pgEnum("pet_type", [
  "DOG",
  "CAT",
  "FISH",
  "BIRD",
  "REPTILE",
  "RODENT",
  "OTHER",
]);

petTypeEnum.enumValues;

export const petTable = pgTable("pet", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  ownerId: integer()
    .notNull()
    .references(() => ownerTable.id),
  name: text().notNull(),
  birthday: date(),
  petType: petTypeEnum().notNull().default("OTHER"),
  breed: text(),
  weight: doublePrecision(),
  chipNumber: text(),
  photo: text(),
});
