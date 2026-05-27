import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import aiRoutes from "./routes/ai.routes";
import airdropRoute from "./routes/airdrop.route.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.get("/", (_, res) => {
  res.send("ElectionPoll AI Backend is running");
});

app.use("/api/ai", aiRoutes);
app.use("/api", airdropRoute);

export default app;