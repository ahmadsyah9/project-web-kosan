import "dotenv/config";
import express from "express";
import cors from "cors";
import { db } from "./prisma/db.ts";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// Tes 1: server hidup
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "Server berjalan" });
});

// Tes 2: server terhubung ke database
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

app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});
