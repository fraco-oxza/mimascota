import express from "express";
import cors from "cors";
import { authorize } from "../controllers/auth";
import { createOwner } from "../controllers/owner";

export const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/v1/authorize", authorize);
app.post("/api/v1/owner", createOwner);

// app.locals.authService = new AuthServiceInMemory(); // Testing
