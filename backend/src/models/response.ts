import {
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { ownerTable } from "./owner";
import { threadTable } from "./thread";

export const responseTable = pgTable("response", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  text: text("text").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  threadId: integer("thread_id")
    .notNull()
    .references(() => threadTable.id),
  ownerId: integer("owner_id")
    .notNull()
    .references(() => ownerTable.id),
});
