import "dotenv/config";
import express from "express";
import cors from "cors";
import { analyzeRouter } from "./routes/analyze.js";

const app = express();
const PORT = process.env.PORT || 8787;
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:5173";

app.use(cors({ origin: CORS_ORIGIN.split(",").map((o) => o.trim()) }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ ok: true, hasApiKey: Boolean(process.env.ANTHROPIC_API_KEY) });
});

app.use("/api", analyzeRouter);

app.use((err, req, res, next) => {
  if (err) {
    const status = err.message?.includes("Unsupported image type") ? 400 : 500;
    return res.status(status).json({ error: err.message || "Unexpected server error." });
  }
  next();
});

app.listen(PORT, () => {
  console.log(`Calorie counter API listening on http://localhost:${PORT}`);
});
