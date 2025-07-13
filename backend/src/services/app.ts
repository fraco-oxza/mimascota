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
import {
  getThreads,
  getThreadById,
  createThread,
  getThreadResponses,
  createResponse,
  likeThread,
  unlikeThread,
  getThreadLikeStatus,
} from "../controllers/thread";
import {
  uploadImage,
  getImage,
  getImageMetadata,
  uploadImageMiddleware,
} from "../controllers/image";
// Import the new error handler
import { errorHandler, catchAsync } from "../middleware/errorHandler";
// Wrap auth middleware to handle async errors
const authMiddleware = catchAsync(authenticateToken);

export const app = express();

app.use(cors());
app.use(express.json());

app.post("/api/v1/authorize", authorize);
app.post("/api/v1/owner", createOwner);
app.get("/api/v1/owner/profile", authMiddleware, getOwnerProfile);
app.put("/api/v1/owner/profile", authMiddleware, updateOwnerProfile);
app.post("/api/v1/pet", authMiddleware, createPet);
app.get("/api/v1/pets/", authMiddleware, getPetsByOwnerId);
app.get("/api/v1/pet/:petId", authMiddleware, getAPetByPetId);
app.delete("/api/v1/pet/:petId", authMiddleware, deletePetById);
app.post("/api/v1/register", authMiddleware, createMedicalRegister);
app.get(
  "/api/v1/registers/:petId",
  authMiddleware,
  getMedicalHistoryByPetId
);
app.get(
  "/api/v1/register/:petId/:registerId",
  authMiddleware,
  getOneMedicalHistory
);
app.get("/api/v1/threads", authMiddleware, getThreads);
app.get("/api/v1/threads/:id", authMiddleware, getThreadById);
app.post("/api/v1/threads", authMiddleware, createThread);
app.get("/api/v1/threads/:id/responses", authMiddleware, getThreadResponses);
app.post("/api/v1/threads/:id/responses", authMiddleware, createResponse);
app.post("/api/v1/threads/:id/like", authMiddleware, likeThread);
app.delete("/api/v1/threads/:id/like", authMiddleware, unlikeThread);
app.get(
  "/api/v1/threads/:id/like/status",
  authMiddleware,
  getThreadLikeStatus
);

// Image endpoints
app.post("/api/v1/images", authMiddleware, uploadImageMiddleware, uploadImage);
app.get("/api/v1/images/:imageId", getImage);
app.get("/api/v1/images/:imageId/metadata", getImageMetadata);

// Use the new error handling middleware
app.use(errorHandler);
