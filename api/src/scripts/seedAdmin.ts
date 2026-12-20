import "dotenv/config";
import { db } from "../prisma/db.js";
import bcrypt from "bcryptjs";

async function seedAdmin() {
  try {
    console.log("🌱 Seeding admin user...");

    // Check if admin already exists
    const existingAdmin = await (
      db.orm.public.User.where({ email: "admin@kosan.local" }) as any
    ).all();

    if (existingAdmin.length > 0) {
      console.log("✅ Admin user already exists");
      process.exit(0);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash("admin123", 10);

    // Create admin user
    const admin = await db.orm.public.User.create({
      nama: "Admin Kosan",
      email: "admin@kosan.local",
      password: hashedPassword,
      noHp: "085123456789",
      role: "ADMIN",
    });

    console.log("✅ Admin user created successfully!");
    console.log(`
📋 Admin Credentials:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Email:    admin@kosan.local
Password: admin123
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `);

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding admin:", error);
    process.exit(1);
  }
}

seedAdmin();
