import { Router } from "express";
import multer from "multer";
import { analyzeFoodPhoto } from "../services/anthropicVision.js";

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(new Error("Unsupported image type. Use JPEG, PNG or WebP."));
      return;
    }
    cb(null, true);
  },
});

export const analyzeRouter = Router();

analyzeRouter.post("/analyze", upload.single("photo"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No photo uploaded. Send it as multipart field 'photo'." });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({
      error: "Server is missing ANTHROPIC_API_KEY. Add it to backend/.env and restart the server.",
    });
  }

  try {
    const analysis = await analyzeFoodPhoto(req.file.buffer, req.file.mimetype);
    res.json(analysis);
  } catch (err) {
    console.error("Food photo analysis failed:", err);
    res.status(502).json({ error: "Failed to analyze the photo. Please try again." });
  }
});
