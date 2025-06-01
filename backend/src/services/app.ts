import express from "express";
import cors from "cors";
import { drizzle } from "drizzle-orm/node-postgres";
import {authorize} from "../controllers/auth";
import {createOwner} from "../controllers/owner";
import {AuthServiceWithPG} from "./auth";

const db = drizzle(process.env.DATABASE_URL!);

export const app = express();
app.use(cors());
app.post("api/v1/authorize", authorize);
app.post("api/v1/owner", createOwner);
app.locals.authService = new AuthServiceWithPG(db); // Caso real
// app.locals.authService = new AuthServiceInMemory(); // Testing
