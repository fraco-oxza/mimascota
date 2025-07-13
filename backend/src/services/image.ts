import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { imageTable, type Image, type NewImage } from "../models/image";
import { NodePgDatabase } from "drizzle-orm/node-postgres/driver";
import { eq } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import sharp from "sharp";

// Utility function to convert image to WebP format and resize to 128x128
async function convertToWebP(imageBuffer: Buffer): Promise<Buffer> {
  return await sharp(imageBuffer)
    .resize(128, 128, { 
      fit: 'cover', // Crop to fill the entire 128x128 area
      position: 'center' // Center the crop
    })
    .webp({ quality: 85 }) // Good quality with compression
    .toBuffer();
}

export interface ImageService {
  uploadImage(
    file: Express.Multer.File,
    uploadedBy: number
  ): Promise<{ id: number; imageId: string }>;
  getImageById(imageId: string): Promise<{ stream: any; contentType: string } | null>;
  getImageMetadata(imageId: string): Promise<Image | null>;
}

export class ImageServiceWithS3 implements ImageService {
  private db: NodePgDatabase;
  private s3Client: S3Client;
  private bucketName: string;

  constructor(db: NodePgDatabase) {
    this.db = db;
    this.bucketName = process.env.S3_BUCKET_NAME || "mimascota-images";
    
    this.s3Client = new S3Client({
      region: process.env.AWS_REGION || "us-east-1",
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      },
      endpoint: process.env.AWS_S3_ENDPOINT,
      forcePathStyle: process.env.AWS_S3_ENDPOINT ? true : false,
    });
  }

  async uploadImage(
    file: Express.Multer.File,
    uploadedBy: number
  ): Promise<{ id: number; imageId: string }> {
    // Generate unique filename with .webp extension
    const uniqueFilename = `${uuidv4()}.webp`;
    const s3Key = `images/${uniqueFilename}`;

    try {
      // Convert image to WebP format
      const webpBuffer = await convertToWebP(file.buffer);

      // Upload to S3
      const putCommand = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: s3Key,
        Body: webpBuffer,
        ContentType: "image/webp",
        ContentLength: webpBuffer.length,
      });

      await this.s3Client.send(putCommand);

      // Save metadata to database
      const imageData: NewImage = {
        filename: uniqueFilename,
        originalName: file.originalname,
        mimeType: "image/webp",
        size: webpBuffer.length,
        s3Key: s3Key,
        s3Bucket: this.bucketName,
        uploadedBy: uploadedBy,
      };

      const result = await this.db
        .insert(imageTable)
        .values(imageData)
        .returning({ id: imageTable.id });

      return {
        id: result[0].id,
        imageId: uniqueFilename.split('.')[0], // Return UUID without extension
      };
    } catch (error) {
      console.error("Error uploading image:", error);
      throw new Error("Failed to upload image");
    }
  }

  async getImageById(imageId: string): Promise<{ stream: any; contentType: string } | null> {
    try {
      // First try to find WebP format (new format)
      let images = await this.db
        .select()
        .from(imageTable)
        .where(eq(imageTable.filename, `${imageId}.webp`))
        .limit(1);

      if (images.length === 0) {
        // Try with legacy formats for backward compatibility
        const extensions = ['jpg', 'png', 'jpeg', 'gif'];
        let image = null;
        
        for (const ext of extensions) {
          const imgs = await this.db
            .select()
            .from(imageTable)
            .where(eq(imageTable.filename, `${imageId}.${ext}`))
            .limit(1);
          
          if (imgs.length > 0) {
            image = imgs[0];
            break;
          }
        }
        
        if (!image) {
          return null;
        }
        
        images = [image];
      }

      const image = images[0];

      // Get object from S3
      const getCommand = new GetObjectCommand({
        Bucket: image.s3Bucket,
        Key: image.s3Key,
      });

      const response = await this.s3Client.send(getCommand);

      return {
        stream: response.Body,
        contentType: image.mimeType,
      };
    } catch (error) {
      console.error("Error getting image:", error);
      return null;
    }
  }

  async getImageMetadata(imageId: string): Promise<Image | null> {
    try {
      // First try to find WebP format (new format)
      let images = await this.db
        .select()
        .from(imageTable)
        .where(eq(imageTable.filename, `${imageId}.webp`))
        .limit(1);

      if (images.length === 0) {
        // Try with legacy formats for backward compatibility
        const extensions = ['jpg', 'png', 'jpeg', 'gif'];
        
        for (const ext of extensions) {
          const imgs = await this.db
            .select()
            .from(imageTable)
            .where(eq(imageTable.filename, `${imageId}.${ext}`))
            .limit(1);
          
          if (imgs.length > 0) {
            return imgs[0];
          }
        }
        
        return null;
      }

      return images[0];
    } catch (error) {
      console.error("Error getting image metadata:", error);
      return null;
    }
  }
}

export class MockImageService implements ImageService {
  private images: Map<string, {
    id: number;
    file: Express.Multer.File;
    uploadedBy: number;
    imageId: string;
    webpBuffer: Buffer; // Store converted WebP buffer
  }> = new Map();
  private counter = 1;

  async uploadImage(
    file: Express.Multer.File,
    uploadedBy: number
  ): Promise<{ id: number; imageId: string }> {
    const imageId = uuidv4();
    const id = this.counter++;
    
    // For mock service, if buffer contains "fake image data", simulate WebP conversion
    let webpBuffer: Buffer;
    const bufferContent = file.buffer.toString();
    
    if (bufferContent.includes("fake image data")) {
      // Create a mock WebP buffer for testing
      webpBuffer = Buffer.from("mock webp data");
    } else {
      // Try to convert to WebP for real image data
      try {
        webpBuffer = await convertToWebP(file.buffer);
      } catch (error) {
        // If conversion fails, create a mock buffer
        webpBuffer = Buffer.from("mock webp data");
      }
    }
    
    this.images.set(imageId, {
      id,
      file,
      uploadedBy,
      imageId,
      webpBuffer,
    });

    return { id, imageId };
  }

  async getImageById(imageId: string): Promise<{ stream: any; contentType: string } | null> {
    const image = this.images.get(imageId);
    if (!image) {
      return null;
    }

    return {
      stream: Buffer.from(image.webpBuffer),
      contentType: 'image/webp', // Always return WebP
    };
  }

  async getImageMetadata(imageId: string): Promise<Image | null> {
    const image = this.images.get(imageId);
    if (!image) {
      return null;
    }

    return {
      id: image.id,
      filename: `${imageId}.webp`, // Always use .webp extension
      originalName: image.file.originalname,
      mimeType: 'image/webp', // Always WebP
      size: image.webpBuffer.length, // Size of converted image
      s3Key: `images/${imageId}.webp`,
      s3Bucket: "mock-bucket",
      uploadedBy: image.uploadedBy,
      createdAt: new Date(),
    };
  }
}
