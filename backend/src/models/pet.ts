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

petTypeEnum.enumValues

export const petTable = pgTable("pet", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  ownerId: integer().notNull(),
  name: text().notNull(),
  birthday: date(),
  petType: petTypeEnum().notNull().default("OTHER"),
  breed: text(),
  weight: doublePrecision(),
  chipNumber: text(),
  photo: text(),
});

export const petOwnerTable = pgTable(
  "pet_owner",
  {
    petId: integer()
      .notNull()
      .references(() => petTable.ownerId, { onDelete: "cascade" }),
    ownerId: integer()
      .notNull()
      .references(() => ownerTable.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.petId, table.ownerId] })],
);
