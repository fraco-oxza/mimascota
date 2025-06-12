import { drizzle } from "drizzle-orm/node-postgres";
import { AuthServiceWithPG } from "./auth";
import { ownerTable } from "../models/owner";
import { eq } from "drizzle-orm";

describe.skip("Auth service related tests", () => {
  const db = drizzle(process.env.TEST_DATABASE_URL!);
  const authService = new AuthServiceWithPG(db);

  it("Create valid user", async () => {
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

  it("Create duplicated user", async () => {
    await authService.createUser("hola1234@info.cl", "hola1234", "Hola");
    await authService.createUser("hola1234@info.cl", "hola1234", "Hola");
  });
});
