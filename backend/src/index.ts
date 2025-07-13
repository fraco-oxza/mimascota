import { app } from "./services/app";
import { AuthServiceWithPG } from "./services/auth";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { PetServiceWithPG } from "./services/pet";
import { ThreadServiceWithPG } from "./services/thread";
import { ImageServiceWithS3 } from "./services/image";
import { medicalHistoryWithPG } from "./services/medicalHistory";
import { ImageMigrationService } from "./services/imageMigration";

const db = drizzle(process.env.DATABASE_URL!);

migrate(db, { migrationsFolder: "./drizzle" }).then(
  async () => {
    console.log("Migrations complete");
    
    // Initialize services
    app.locals.authService = new AuthServiceWithPG(db);
    app.locals.petService = new PetServiceWithPG(db);
    app.locals.threadService = new ThreadServiceWithPG(db);
    app.locals.imageService = new ImageServiceWithS3(db);
    app.locals.medicalRegisterService = new medicalHistoryWithPG(db);

    // Run image migration to WebP format
    const imageMigrationService = new ImageMigrationService(db);
    await imageMigrationService.runStartupMigration();

    console.log("Server is running on port 5000");
    app.listen(5000);
  },
  (err) => {
    console.error(err);
    process.exit(1);
  }
);
