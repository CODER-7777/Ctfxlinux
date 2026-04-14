import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 4000;

  app.use(cors());
  app.use(express.json());

  // MongoDB Connection
  const MONGODB_URI = process.env.MONGODB_URI;
  if (MONGODB_URI) {
    try {
      await mongoose.connect(MONGODB_URI);
      console.log('✅ Connected to MongoDB successfully');
    } catch (error) {
      console.error('❌ MongoDB connection error:', error);
    }
  } else {
    console.warn('⚠️ MONGODB_URI not found in environment variables. MongoDB connection skipped.');
  }

  // API routes
  app.get("/api/v1/heartbeat", (req, res) => {
    // This is for Level 4: Network Interception
    res.json({ 
      status: "STABLE", 
      node: "IITK-AR-01",
      system_message: "ENCRYPTED_DATA_FOLLOWS",
      flag: "CB_LEVEL_4_HUMAN" 
    });
  });

  const LEVEL_FLAGS: Record<number, string> = {
    0: "CB_LEVEL_0_GHOST",
    1: "CB_LEVEL_1_DASHED",
    2: "CB_LEVEL_2_SPACES",
    3: "CB_LEVEL_3_HIDDEN",
    4: "CB_LEVEL_4_HUMAN",
    5: "CB_LEVEL_5_SEARCH",
    6: "CB_LEVEL_6_GREP",
    7: "CB_LEVEL_7_BASE64",
    8: "CB_LEVEL_8_UNIQUE",
    9: "CB_LEVEL_9_STRINGS",
    10: "CB_LEVEL_10_TRANSLATION"
  };

  app.post("/api/v1/verify-flag", (req, res) => {
    const { levelId, flag } = req.body;
    if (typeof levelId === 'number' && typeof flag === 'string') {
      const expectedFlag = LEVEL_FLAGS[levelId];
      if (expectedFlag && flag === expectedFlag) {
        res.json({ success: true });
        return;
      }
    }
    res.json({ success: false });
  });

  // Example MongoDB Model & Route (Ready for future use)
  const LogSchema = new mongoose.Schema({
    userId: String,
    action: String,
    timestamp: { type: Date, default: Date.now }
  });
  const Log = mongoose.model('Log', LogSchema);

  app.post('/api/logs', async (req, res) => {
    try {
      if (mongoose.connection.readyState !== 1) {
        res.status(503).json({ error: 'Database not connected' });
        return;
      }
      const newLog = new Log(req.body);
      await newLog.save();
      res.status(201).json(newLog);
    } catch (error) {
      res.status(500).json({ error: 'Failed to save log' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
