import { app } from "./services/app";
import { AuthServiceWithPG } from "./services/auth";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { PetServiceWithPG } from "./services/pet";
import { ThreadServiceWithPG } from "./services/thread";
import { ImageServiceWithS3 } from "./services/image";
import { medicalHistoryWithPG } from "./services/medicalHistory";

const db = drizzle(process.env.DATABASE_URL!);

migrate(db, { migrationsFolder: "./drizzle" }).then(
  () => {
    console.log("Migrations complete");
  },
  (err) => {
    console.error(err);
    process.exit(1);
  }
);

app.locals.authService = new AuthServiceWithPG(db);
app.locals.petService = new PetServiceWithPG(db);
app.locals.threadService = new ThreadServiceWithPG(db);
app.locals.imageService = new ImageServiceWithS3(db);
app.locals.medicalRegisterService = new medicalHistoryWithPG(db);

console.log("Server is running on port 5000");
app.listen(5000);
