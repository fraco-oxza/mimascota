import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { imageTable, type Image, type NewImage } from "../models/image";
import { NodePgDatabase } from "drizzle-orm/node-postgres/driver";
import { eq } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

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
    // Generate unique filename
    const fileExtension = file.originalname.split('.').pop();
    const uniqueFilename = `${uuidv4()}.${fileExtension}`;
    const s3Key = `images/${uniqueFilename}`;

    try {
      // Upload to S3
      const putCommand = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: s3Key,
        Body: file.buffer,
        ContentType: file.mimetype,
        ContentLength: file.size,
      });

      await this.s3Client.send(putCommand);

      // Save metadata to database
      const imageData: NewImage = {
        filename: uniqueFilename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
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
      // Find image in database
      const images = await this.db
        .select()
        .from(imageTable)
        .where(eq(imageTable.filename, `${imageId}.jpg`))
        .limit(1);

      if (images.length === 0) {
        // Try with other common extensions
        const extensions = ['png', 'jpeg', 'gif', 'webp'];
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
        
        images.push(image);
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
      const images = await this.db
        .select()
        .from(imageTable)
        .where(eq(imageTable.filename, `${imageId}.jpg`))
        .limit(1);

      if (images.length === 0) {
        // Try with other common extensions
        const extensions = ['png', 'jpeg', 'gif', 'webp'];
        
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
  }> = new Map();
  private counter = 1;

  async uploadImage(
    file: Express.Multer.File,
    uploadedBy: number
  ): Promise<{ id: number; imageId: string }> {
    const imageId = uuidv4();
    const id = this.counter++;
    
    this.images.set(imageId, {
      id,
      file,
      uploadedBy,
      imageId,
    });

    return { id, imageId };
  }

  async getImageById(imageId: string): Promise<{ stream: any; contentType: string } | null> {
    const image = this.images.get(imageId);
    if (!image) {
      return null;
    }

    return {
      stream: Buffer.from(image.file.buffer),
      contentType: image.file.mimetype,
    };
  }

  async getImageMetadata(imageId: string): Promise<Image | null> {
    const image = this.images.get(imageId);
    if (!image) {
      return null;
    }

    return {
      id: image.id,
      filename: `${imageId}.${image.file.originalname.split('.').pop()}`,
      originalName: image.file.originalname,
      mimeType: image.file.mimetype,
      size: image.file.size,
      s3Key: `images/${imageId}`,
      s3Bucket: "mock-bucket",
      uploadedBy: image.uploadedBy,
      createdAt: new Date(),
    };
  }
}
