import { pgTable, integer, text, index } from "drizzle-orm/pg-core";

export const ownerTable = pgTable(
  "owner",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    name: text().notNull(),
    email: text().unique().notNull(),
    passwordHash: text().notNull(),
  },
  (table) => [index("idx_owner_email").using("hash", table.email)],
);
