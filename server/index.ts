import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { handleSheetsData } from "./routes/sheets";
import { handleExcelUpload, upload } from "./routes/upload-excel";

export function createServer() {
  const app = express();

  // Middleware
  // Configure CORS to allow requests from the same origin and localhost
  const corsOptions = {
    origin: [
      "http://localhost:8080",
      "http://localhost:3000",
      "http://127.0.0.1:8080",
      /.*\.fly\.dev$/, // Allow all fly.dev deployments
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Accept"],
    optionsSuccessStatus: 200,
  };

  app.use(cors(corsOptions));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Health check endpoint
  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);
  app.get("/api/sheets", handleSheetsData);
  app.post("/api/upload-excel", upload.single("file"), handleExcelUpload);

  return app;
}
