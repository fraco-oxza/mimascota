import {
  integer,
  pgTable,
  timestamp,
  primaryKey,
} from "drizzle-orm/pg-core";
import { threadTable } from "./thread";
import { ownerTable } from "./owner";

export const threadLikeTable = pgTable(
  "thread_like",
  {
    threadId: integer("thread_id")
      .notNull()
      .references(() => threadTable.id, { onDelete: "cascade" }),
    ownerId: integer("owner_id")
      .notNull()
      .references(() => ownerTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.threadId, table.ownerId] })]
);
