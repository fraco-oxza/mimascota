import {
  integer,
  pgTable,
  text,
  timestamp,
  pgEnum,
  varchar,
} from "drizzle-orm/pg-core";
import { ownerTable } from "./owner";

export const threadTypeEnum = pgEnum("thread_type", [
  "Help",
  "Adoption",
  "Health",
  "Training",
  "General",
  "Lost",
]);

export const threadTable = pgTable("thread", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  title: varchar("title", { length: 256 }).notNull(),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  ownerId: integer("owner_id")
    .notNull()
    .references(() => ownerTable.id),
  threadType: threadTypeEnum("thread_type").notNull(),
});
