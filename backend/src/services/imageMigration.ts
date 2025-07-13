import { S3Client, GetObjectCommand, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { imageTable } from "../models/image";
import { NodePgDatabase } from "drizzle-orm/node-postgres/driver";
import { eq, and, not } from "drizzle-orm";
import sharp from "sharp";

export class ImageMigrationService {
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

  private async convertToWebP(imageBuffer: Buffer): Promise<Buffer> {
    return await sharp(imageBuffer)
      .webp({ quality: 85 })
      .toBuffer();
  }

  async migrateImagesToWebP(): Promise<void> {
    try {
      console.log("🔄 Checking for images to convert to WebP...");

      // Find all images that are not already WebP
      const imagesToConvert = await this.db
        .select()
        .from(imageTable)
        .where(not(eq(imageTable.mimeType, 'image/webp')));

      if (imagesToConvert.length === 0) {
        console.log("✅ All images are already in WebP format.");
        return;
      }

      console.log(`📸 Found ${imagesToConvert.length} images to convert to WebP`);

      let converted = 0;
      let failed = 0;

      for (const image of imagesToConvert) {
        try {
          console.log(`🔄 Converting ${image.filename}...`);

          // Download original image from S3
          const getCommand = new GetObjectCommand({
            Bucket: image.s3Bucket,
            Key: image.s3Key,
          });

          const response = await this.s3Client.send(getCommand);
          const imageBuffer = Buffer.from(await response.Body!.transformToByteArray());

          // Convert to WebP
          const webpBuffer = await this.convertToWebP(imageBuffer);

          // Generate new filename and S3 key
          const imageId = image.filename.split('.')[0];
          const newFilename = `${imageId}.webp`;
          const newS3Key = `images/${newFilename}`;

          // Upload WebP version to S3
          const putCommand = new PutObjectCommand({
            Bucket: this.bucketName,
            Key: newS3Key,
            Body: webpBuffer,
            ContentType: 'image/webp',
            ContentLength: webpBuffer.length,
          });

          await this.s3Client.send(putCommand);

          // Update database record
          await this.db
            .update(imageTable)
            .set({
              filename: newFilename,
              mimeType: 'image/webp',
              size: webpBuffer.length,
              s3Key: newS3Key,
            })
            .where(eq(imageTable.id, image.id));

          // Delete original image from S3
          try {
            const deleteCommand = new DeleteObjectCommand({
              Bucket: image.s3Bucket,
              Key: image.s3Key,
            });
            await this.s3Client.send(deleteCommand);
          } catch (deleteError) {
            console.warn(`⚠️  Could not delete original ${image.filename}:`, deleteError);
          }

          console.log(`✅ Converted ${image.filename} -> ${newFilename}`);
          converted++;

        } catch (error) {
          console.error(`❌ Failed to convert ${image.filename}:`, error);
          failed++;
        }

        // Small delay to avoid overwhelming S3
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      console.log(`🎉 Migration completed! Converted: ${converted}, Failed: ${failed}`);

    } catch (error) {
      console.error("💥 Error during image migration:", error);
      // Don't throw error to prevent app from crashing on startup
    }
  }

  async runStartupMigration(): Promise<void> {
    // Only run migration if we have S3 credentials configured
    if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
      console.log("ℹ️  S3 not configured, skipping image migration");
      return;
    }

    // Run migration in background to not block app startup
    setImmediate(async () => {
      await this.migrateImagesToWebP();
    });
  }
}
