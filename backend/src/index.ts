import express from "express";
import cors from "cors";

const app = express();
app.use(cors());

console.log("Server is running on port 5000");
app.listen(5000);
