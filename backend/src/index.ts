import "dotenv/config";
import express from "express";
import cors from "cors";
import { db } from "./prisma/db.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import v1Routes from "./routes/v1/index.ts";
import { automaticTagihanService } from "./services/automaticTagihanService.ts";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Middleware
// Izinkan frontend dev di semua port localhost (5173, 5174, dst.)
app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = [
        'http://localhost:5173',
        'http://localhost:5174',
        'http://localhost:5175',
        'http://localhost:5176',
        'http://127.0.0.1:5173',
        'http://127.0.0.1:5174',
        'http://127.0.0.1:5175',
        'http://127.0.0.1:5176',
        'http://192.168.2.153:5173',
        'http://192.168.2.153:5174',
        'http://192.168.2.153:5175',
        'http://192.168.2.153:5176',
      ];

      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Origin tidak diizinkan oleh CORS"));
      }
    },
  })
);
// Limit dinaikkan untuk upload bukti transfer (gambar base64)
app.use(express.json({ limit: "15mb" }));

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

  const runAutomaticTagihan = async () => {
    try {
      const created = await automaticTagihanService.processMonthlyTagihan();
      if (created > 0) {
        console.log(`Scheduler tagihan: ${created} tagihan otomatis dibuat`);
      }
    } catch (error) {
      console.error("Scheduler tagihan gagal:", error);
    }
  };

  runAutomaticTagihan();
  setInterval(runAutomaticTagihan, 24 * 60 * 60 * 1000);
});
