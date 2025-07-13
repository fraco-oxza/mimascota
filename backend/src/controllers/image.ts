import express from "express";
import multer from "multer";
import { 
  ValidationError, 
  AuthenticationError 
} from "../types/errors";
import { catchAsync, sendSuccess } from "../middleware/errorHandler";

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow only image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(null, false);
    }
  },
});

export const uploadImageMiddleware = upload.single('image');

export const uploadImage = catchAsync(async (
  request: express.Request,
  response: express.Response
): Promise<void> => {
  if (!request.file) {
    throw new ValidationError("No image file provided");
  }

  const userId = request.user?.id;
  if (!userId) {
    throw new AuthenticationError("User not authenticated");
  }

  const result = await request.app.locals.imageService.uploadImage(
    request.file,
    userId
  );

  sendSuccess(response, {
    imageId: result.imageId,
    id: result.id,
  }, 201);
});

export const getImage = catchAsync(async (
  request: express.Request,
  response: express.Response
): Promise<void> => {
  const { imageId } = request.params;

  if (!imageId) {
    throw new ValidationError("Image ID is required");
  }

  const imageData = await request.app.locals.imageService.getImageById(imageId);

  if (!imageData) {
    throw new ValidationError("Image not found");
  }

  // Set content type
  response.setHeader('Content-Type', imageData.contentType);
  response.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 1 day

  // Stream the image
  if (imageData.stream.pipe) {
    imageData.stream.pipe(response);
  } else {
    // For buffer data (mock service)
    response.send(imageData.stream);
  }
});

export const getImageMetadata = catchAsync(async (
  request: express.Request,
  response: express.Response
): Promise<void> => {
  const { imageId } = request.params;

  if (!imageId) {
    throw new ValidationError("Image ID is required");
  }

  const metadata = await request.app.locals.imageService.getImageMetadata(imageId);

  if (!metadata) {
    throw new ValidationError("Image not found");
  }

  // Return metadata without sensitive information
  sendSuccess(response, {
    id: metadata.id,
    originalName: metadata.originalName,
    mimeType: metadata.mimeType,
    size: metadata.size,
    createdAt: metadata.createdAt,
  });
});
