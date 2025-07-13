/// <reference path="../types/express.d.ts" />
import argon2 from "argon2";
import express from "express";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { NodePgDatabase } from "drizzle-orm/node-postgres/driver";

import { ownerTable } from "../models/owner";
import { 
  AuthenticationError, 
  AuthorizationError, 
  ConflictError, 
  NotFoundError,
  ValidationError,
  handleDatabaseError 
} from "../types/errors";

export interface AuthService {
  createUser(email: string, password: string, name: string): Promise<number>;
  createSession(email: string, password: string): Promise<string>;
  getOwnerProfile(
    ownerId: number
  ): Promise<{ id: number; name: string; email: string } | null>;
  updateOwnerProfile(
    ownerId: number,
    updates: { name?: string; email?: string; password?: string }
  ): Promise<{ id: number; name: string; email: string } | null>;
}

// JWT middleware for authentication
export function authenticateToken(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    throw new AuthenticationError("Access token required");
  }

  const jwtSecret = process.env.JWT_SECRET_KEY || "81fee6c53cb1546d6a80"; // Use same default as MockAuthService

  jwt.verify(token, jwtSecret, (err: any, decoded: any) => {
    if (err) {
      throw new AuthorizationError("Invalid or expired token");
    }

    req.user = { id: decoded.sub };
    next();
  });
}

export class AuthServiceWithPG implements AuthService {
  db: NodePgDatabase;

  constructor(db: NodePgDatabase) {
    this.db = db;
  }

  async createUser(
    email: string,
    password: string,
    name: string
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
      throw handleDatabaseError(error, 'createUser');
    }
  }

  async createSession(email: string, password: string): Promise<string> {
    try {
      const possibleOwner = await this.db
        .select()
        .from(ownerTable)
        .where(eq(ownerTable.email, email));

      if (possibleOwner.length == 0) {
        throw new AuthenticationError("Invalid credentials");
      }
      
      const owner = possibleOwner[0];
      const validPassword = await argon2.verify(owner.passwordHash, password);

      if (!validPassword) {
        throw new AuthenticationError("Invalid credentials");
      }

      const token = jwt.sign(
        { sub: owner.id },
        process.env.JWT_SECRET_KEY || "81fee6c53cb1546d6a80"
      ); // FIXME: create an abstraction to the envs and add a expiration time

      return token;
    } catch (error) {
      if (error instanceof AuthenticationError) {
        throw error;
      }
      throw handleDatabaseError(error as any, 'createSession');
    }
  }

  async getOwnerProfile(
    ownerId: number
  ): Promise<{ id: number; name: string; email: string } | null> {
    try {
      const ownerResult = await this.db
        .select({
          id: ownerTable.id,
          name: ownerTable.name,
          email: ownerTable.email,
        })
        .from(ownerTable)
        .where(eq(ownerTable.id, ownerId));

      if (ownerResult.length === 0) {
        return null;
      }

      return ownerResult[0];
    } catch (error) {
      throw handleDatabaseError(error as any, 'getOwnerProfile');
    }
  }

  async updateOwnerProfile(
    ownerId: number,
    updates: { name?: string; email?: string; password?: string }
  ): Promise<{ id: number; name: string; email: string } | null> {
    try {
      const updateData: Partial<typeof ownerTable.$inferInsert> = {};

      if (updates.name) {
        updateData.name = updates.name;
      }
      if (updates.email) {
        updateData.email = updates.email;
      }
      if (updates.password) {
        updateData.passwordHash = await argon2.hash(updates.password);
      }

      // Check if there are any updates to apply
      if (Object.keys(updateData).length === 0) {
        return this.getOwnerProfile(ownerId);
      }

      const updatedOwner = await this.db
        .update(ownerTable)
        .set(updateData)
        .where(eq(ownerTable.id, ownerId))
        .returning({
          id: ownerTable.id,
          name: ownerTable.name,
          email: ownerTable.email,
        });

      if (updatedOwner.length === 0) {
        return null;
      }

      return updatedOwner[0];
    } catch (error: any) {
      throw handleDatabaseError(error, 'updateOwnerProfile');
    }
  }
}

export class MockAuthService implements AuthService {
  users: Map<string, { password: string; name: string; id: number }> =
    new Map();
  private currentId = 321;

  async createUser(
    email: string,
    password: string,
    name: string
  ): Promise<number> {
    if (this.users.has(email)) {
      throw new ConflictError("User already exists");
    }

    const userId = this.currentId++;
    this.users.set(email, { password, name, id: userId });
    return userId;
  }

  async createSession(email: string, password: string): Promise<string> {
    const user = this.users.get(email);
    if (!user || user.password != password) {
      throw new AuthenticationError("Invalid credentials");
    }

    const token = jwt.sign({ sub: user.id }, "81fee6c53cb1546d6a80");

    return token;
  }

  async getOwnerProfile(
    ownerId: number
  ): Promise<{ id: number; name: string; email: string } | null> {
    for (const [email, userData] of this.users.entries()) {
      if (userData.id === ownerId) {
        return {
          id: userData.id,
          name: userData.name,
          email: email,
        };
      }
    }
    return null;
  }

  async updateOwnerProfile(
    ownerId: number,
    updates: { name?: string; email?: string; password?: string }
  ): Promise<{ id: number; name: string; email: string } | null> {
    // Find the user by ID
    let userEmail: string | null = null;
    for (const [email, userData] of this.users.entries()) {
      if (userData.id === ownerId) {
        userEmail = email;
        break;
      }
    }

    if (!userEmail) {
      return null;
    }

    const userData = this.users.get(userEmail)!;

    // Check if email is being updated and if it already exists
    if (updates.email && updates.email !== userEmail) {
      if (this.users.has(updates.email)) {
        throw new ConflictError("Email already exists");
      }
      
      // Remove old email entry and add new one
      this.users.delete(userEmail);
      this.users.set(updates.email, {
        ...userData,
        name: updates.name || userData.name,
        password: updates.password || userData.password,
      });
      userEmail = updates.email;
    } else {
      // Update existing entry
      this.users.set(userEmail, {
        ...userData,
        name: updates.name || userData.name,
        password: updates.password || userData.password,
      });
    }

    return {
      id: userData.id,
      name: updates.name || userData.name,
      email: userEmail,
    };
  }
}
