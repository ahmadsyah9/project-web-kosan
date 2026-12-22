import "dotenv/config";
import { db } from "./dist/prisma/db.js";

async function test() {
  try {
    console.log("Testing database...");
    
    // Get users
    const users = await db.orm.public.User.all();
    console.log("Users:", users.map(u => ({ id: u.id, email: u.email, role: u.role })));

    // Get sewa
    const sewa = await db.orm.public.Sewa.all();
    console.log("Sewa count:", sewa.length);

    // Get tagihan
    const tagihan = await db.orm.public.Tagihan.all();
    console.log("Tagihan count:", tagihan.length);

    // Get pembayaran
    const pembayaran = await db.orm.public.Pembayaran.all();
    console.log("Pembayaran count:", pembayaran.length);
    
    if (pembayaran.length > 0) {
      console.log("Sample pembayaran:", pembayaran[0]);
    }
  } catch (error) {
    console.error("Error:", error.message);
  }
  process.exit(0);
}

test();
