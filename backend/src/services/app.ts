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
export const app = express();

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ 
    status: "ok", 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development"
  });
});

app.post("/api/v1/authorize", authorize);
app.post("/api/v1/owner", createOwner);
app.get("/api/v1/owner/profile", authenticateToken, getOwnerProfile);
app.put("/api/v1/owner/profile", authenticateToken, updateOwnerProfile);
app.post("/api/v1/pet", authenticateToken, createPet);
app.get("/api/v1/pets/", authenticateToken, getPetsByOwnerId);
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
app.get("/api/v1/threads", authenticateToken, getThreads);
app.get("/api/v1/threads/:id", authenticateToken, getThreadById);
app.post("/api/v1/threads", authenticateToken, createThread);
app.get("/api/v1/threads/:id/responses", authenticateToken, getThreadResponses);
app.post("/api/v1/threads/:id/responses", authenticateToken, createResponse);
app.post("/api/v1/threads/:id/like", authenticateToken, likeThread);
app.delete("/api/v1/threads/:id/like", authenticateToken, unlikeThread);
app.get(
  "/api/v1/threads/:id/like/status",
  authenticateToken,
  getThreadLikeStatus
);

// Image endpoints
app.post("/api/v1/images", authenticateToken, uploadImageMiddleware, uploadImage);
app.get("/api/v1/images/:imageId", getImage);
app.get("/api/v1/images/:imageId/metadata", getImageMetadata);

app.use(
  (
    err: Error,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error(err.stack);
    if (res.headersSent) {
      return next(err);
    }

    res.status(500).json({
      error: "Internal Server Error",
      message: err.message,
      stack: err.stack,
    });
  }
);
