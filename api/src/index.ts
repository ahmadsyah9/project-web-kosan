import "dotenv/config";
import express from "express";
import cors from "cors";
import { db } from "./prisma/db.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import v1Routes from "./routes/v1/index.ts";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Middleware
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// Health check routes
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "Server berjalan" });
});

app.get("/api/health/db", async (_req, res) => {
  try {
    const kamar = await db.orm.public.Kamar.all();
    res.json({ status: "ok", jumlahKamar: kamar.length });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ status: "error", message: "Gagal terhubung ke database" });
  }
});

// API v1 Routes
app.use("/api/v1", v1Routes);

// Error handler (harus di akhir)
app.use(errorHandler);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ status: "error", message: "Route tidak ditemukan" });
});

app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});