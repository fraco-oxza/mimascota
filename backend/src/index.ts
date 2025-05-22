import express from "express";
import cors from "cors";
import { drizzle } from "drizzle-orm/node-postgres";

const db = drizzle(process.env.DATABASE_URL!);

const app = express();
app.use(cors());

console.log("Server is running on port 5000");
app.listen(5000);
