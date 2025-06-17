import express from "express";
import cors from "cors";
import { authorize } from "../controllers/auth";
import {
  createOwner,
  getOwnerProfile,
  updateOwnerProfile,
} from "../controllers/owner";
import { createPet } from "../controllers/pet";
import { getPetsByOwnerId } from "../controllers/pet";
import { getAPetByPetId } from "../controllers/pet";
import { deletePetById } from "../controllers/pet";
import { authenticateToken } from "./auth";
import { createMedicalRegister } from "../controllers/medicalHistory";
import { getMedicalHistoryByPetId } from "../controllers/medicalHistory";
import { getOneMedicalHistory } from "../controllers/medicalHistory";
export const app = express();

app.use(cors());
app.use(express.json());

app.post("/api/v1/authorize", authorize);
app.post("/api/v1/owner", createOwner);
app.get("/api/v1/owner/profile", authenticateToken, getOwnerProfile);
app.put("/api/v1/owner/profile", authenticateToken, updateOwnerProfile);
app.post("/api/v1/pet", authenticateToken, createPet);
app.get("/api/v1/pets/:ownerId", authenticateToken, getPetsByOwnerId);
app.get("/api/v1/pet/:petId", authenticateToken, getAPetByPetId);
app.delete("/api/v1/pet/:petId", authenticateToken, deletePetById);
app.post("/api/v1/register", authenticateToken, createMedicalRegister);
app.get(
  "/api/v1/registers/:petId",
  authenticateToken,
  getMedicalHistoryByPetId
);
app.get(
  "/api/v1/register/:petId/:registerId",
  authenticateToken,
  getOneMedicalHistory
);
