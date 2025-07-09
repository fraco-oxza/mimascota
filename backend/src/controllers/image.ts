import express from "express";
import multer from "multer";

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

export async function uploadImage(
  request: express.Request,
  response: express.Response
): Promise<void> {
  try {
    if (!request.file) {
      response.status(400).json({ error: "No image file provided" });
      return;
    }

    const userId = request.user?.id;
    if (!userId) {
      response.status(401).json({ error: "User not authenticated" });
      return;
    }

    const result = await request.app.locals.imageService.uploadImage(
      request.file,
      userId
    );

    response.status(201).json({
      success: true,
      imageId: result.imageId,
      id: result.id,
    });
  } catch (error) {
    console.error("Error uploading image:", error);
    if (error instanceof Error) {
      response.status(500).json({ error: error.message });
    } else {
      response.status(500).json({ error: "Internal server error" });
    }
  }
}

export async function getImage(
  request: express.Request,
  response: express.Response
): Promise<void> {
  try {
    const { imageId } = request.params;

    if (!imageId) {
      response.status(400).json({ error: "Image ID is required" });
      return;
    }

    const imageData = await request.app.locals.imageService.getImageById(imageId);

    if (!imageData) {
      response.status(404).json({ error: "Image not found" });
      return;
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
  } catch (error) {
    console.error("Error getting image:", error);
    response.status(500).json({ error: "Internal server error" });
  }
}

export async function getImageMetadata(
  request: express.Request,
  response: express.Response
): Promise<void> {
  try {
    const { imageId } = request.params;

    if (!imageId) {
      response.status(400).json({ error: "Image ID is required" });
      return;
    }

    const metadata = await request.app.locals.imageService.getImageMetadata(imageId);

    if (!metadata) {
      response.status(404).json({ error: "Image not found" });
      return;
    }

    // Return metadata without sensitive information
    response.json({
      id: metadata.id,
      originalName: metadata.originalName,
      mimeType: metadata.mimeType,
      size: metadata.size,
      createdAt: metadata.createdAt,
    });
  } catch (error) {
    console.error("Error getting image metadata:", error);
    response.status(500).json({ error: "Internal server error" });
  }
}
