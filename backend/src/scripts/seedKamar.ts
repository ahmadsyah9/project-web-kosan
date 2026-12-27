import "dotenv/config";
import { db } from "../prisma/db.js";

async function main() {
  console.log("Seeding 15 kamar...");

  const allKamar = await (db.orm.public.Kamar.where({}) as any).all();
  for (const kamar of allKamar) {
    await db.orm.public.Kamar.where({ id: kamar.id }).update({
      fasilitas: null,
    });
  }

  for (let i = 1; i <= 15; i++) {
    const nomor = String(i).padStart(2, "0");
    const existing = await (
      db.orm.public.Kamar.where({ nomor }) as any
    ).all();

    if (existing.length > 0) {
      await db.orm.public.Kamar.where({ nomor }).update({
        harga: 500000,
        fasilitas: null,
        status: "KOSONG",
      });
    } else {
      await db.orm.public.Kamar.create({
        nomor,
        harga: 500000,
        fasilitas: null,
        status: "KOSONG",
      });
    }
  }

  console.log("15 kamar berhasil dibuat atau diperbarui");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
