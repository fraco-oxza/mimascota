import express from "express";
import cors from "cors";
import { authorize } from "../controllers/auth";
import { createOwner } from "../controllers/owner";
import {createPet} from "../controllers/pet";
import { getPetsByOwnerId } from "../controllers/pet";
import { getAPetByPetId } from "../controllers/pet";
import { deletePetById} from "../controllers/pet";


export const app = express();

app.use(cors());
app.use(express.json());

app.post("/api/v1/authorize", authorize);
app.post("/api/v1/owner", createOwner);
app.post("/api/v1/pet", createPet);
app.get("/api/v1/pets/:ownerId", getPetsByOwnerId);
app.get("/api/v1/pets/:ownerId/pet/:petId", getAPetByPetId);
app.delete("/api/v1/pets/:ownerId/pet/:petId", deletePetById);
