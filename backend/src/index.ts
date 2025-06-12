import { app } from "./services/app";
import { AuthServiceWithPG } from "./services/auth";
import { drizzle } from "drizzle-orm/node-postgres";

const db = drizzle(process.env.DATABASE_URL!);
app.locals.authService = new AuthServiceWithPG(db); // Caso real

console.log("Server is running on port 5000");
app.listen(5000);
