import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const telephone = process.env.SUPERADMIN_PHONE || "+22792666942";
    const password = process.env.SUPERADMIN_PASSWORD;

    if (!password || password.length < 6) {
      console.error("❌ Définissez SUPERADMIN_PASSWORD (min 6 caractères) dans .env");
      process.exit(1);
    }

    const existing = await User.findOne({ telephone });

    if (existing) {
      console.log("❌ Admin existe déjà");
      process.exit();
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = new User({
      nom: "Super Admin",
      telephone,
      motDePasse: hashedPassword,
      role: "admin" // 🔥 TRÈS IMPORTANT
    });

    await admin.save();

    console.log("✅ Admin créé !");
    console.log("📱 Téléphone:", telephone);

    process.exit();

  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

createAdmin();
