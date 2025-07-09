import { pgTable, serial, text, timestamp, integer } from "drizzle-orm/pg-core";

export const imageTable = pgTable("images", {
  id: serial("id").primaryKey(),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull(),
  s3Key: text("s3_key").notNull().unique(),
  s3Bucket: text("s3_bucket").notNull(),
  uploadedBy: integer("uploaded_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Image = typeof imageTable.$inferSelect;
export type NewImage = typeof imageTable.$inferInsert;
