import argon2 from "argon2";

import { ownerTable } from "../models/owner";
import { NodePgDatabase } from "drizzle-orm/node-postgres/driver";
import { eq } from "drizzle-orm";
import jwt from "jsonwebtoken";

export interface AuthService {
  createUser(email: string, password: string, name: string): Promise<number>;
  createSession(email: string, password: string): Promise<string>;
}

export class AuthServiceWithPG implements AuthService {
  db: NodePgDatabase;

  constructor(db: NodePgDatabase) {
    this.db = db;
  }

  async createUser(
    email: string,
    password: string,
    name: string,
  ): Promise<number> {
    const owner: typeof ownerTable.$inferInsert = {
      name,
      email,
      passwordHash: await argon2.hash(password),
    };

    try {
      const ownerId = await this.db
        .insert(ownerTable)
        .values(owner)
        .returning({ insertedId: ownerTable.id });

      return ownerId[0].insertedId;
    } catch (error: any) {
      if (error.code === "23505") {
        throw new Error("User already exists");
      }
      throw error;
    }
  }

  async createSession(email: string, password: string): Promise<string> {
    const possibleOwner = await this.db
      .select()
      .from(ownerTable)
      .where(eq(ownerTable.email, email));

    if (possibleOwner.length == 0) {
      throw new Error("User not found");
    }
    const owner = possibleOwner[0];

    const validPassword = await argon2.verify(owner.passwordHash, password);

    if (!validPassword) {
      throw new Error("Invalid password");
    }

    const token = jwt.sign({ sub: owner.id }, process.env.JWT_SECRET_KEY!); // FIXME: create an abstraction to the envs and add a expiration time

    return token;
  }
}

export class MockAuthService implements AuthService {
  users: Map<string, { password: string; name: string }> = new Map();

  async createUser(
    email: string,
    password: string,
    name: string,
  ): Promise<number> {
    if (this.users.has(email)) {
      throw new Error("User already exists");
    }

    this.users.set(email, { password, name });
    return 321; // Mocked user ID
  }

  async createSession(email: string, password: string): Promise<string> {
    const user = this.users.get(email);
    if (!user || user.password != password) {
      throw new Error("Invalid credentials");
    }

    const token = jwt.sign({ sub: 321 }, "81fee6c53cb1546d6a80");

    return token;
  }
}
