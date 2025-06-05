import { drizzle } from "drizzle-orm/node-postgres";
import { AuthServiceWithPG } from "./auth";
import { ownerTable } from "../models/owner";
import { eq } from "drizzle-orm";

test("Create valid user", async () => {
  const db = drizzle(process.env.TEST_DATABASE_URL!);
  const authService = new AuthServiceWithPG(db);

  const ownerId = await authService.createUser(
    "macarena@gmail.com",
    "hola1234",
    "Macarena",
  );

  const owner = await db
    .select()
    .from(ownerTable)
    .where(eq(ownerTable.id, ownerId));

  expect(owner.length).toBe(1);
  expect(owner[0].email).toBe("macarena@gmail.com");
  expect(owner[0].name).toBe("Macarena");
  // TODO: Validate hash

  await db.delete(ownerTable).where(eq(ownerTable.id, ownerId));
});

test("Create duplicated user", async () => {
  await expect(async () => {
    const db = drizzle(process.env.TEST_DATABASE_URL!);
    const auth = new AuthServiceWithPG(db);

    await auth.createUser("hola1234@info.cl", "hola1234", "Hola");
    await auth.createUser("hola1234@info.cl", "hola1234", "Hola");
  }).rejects.toThrow();
});
