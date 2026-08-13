import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import User from "../models/User.js";

const router = express.Router();

// 🔒 Limiter les tentatives de connexion / inscription
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: "Trop de tentatives, réessayez plus tard." },
  standardHeaders: true,
  legacyHeaders: false,
});

// ================= REGISTER =================
router.post("/register", authLimiter, async (req, res) => {
  try {
    const { nom, telephone, motDePasse } = req.body;

    if (!nom || !telephone || !motDePasse) {
      return res.status(400).json({ error: "Tous les champs sont obligatoires" });
    }
    if (typeof motDePasse !== "string" || motDePasse.length < 6) {
      return res.status(400).json({ error: "Le mot de passe doit contenir au moins 6 caractères" });
    }
    if (typeof telephone !== "string" || telephone.length < 8) {
      return res.status(400).json({ error: "Numéro de téléphone invalide" });
    }

    const existingUser = await User.findOne({ telephone });
    if (existingUser) {
      return res.status(400).json({ error: "Numéro déjà utilisé" });
    }

    const hashedPassword = await bcrypt.hash(motDePasse, 10);

    const newUser = new User({
      nom: nom.trim(),
      telephone: telephone.trim(),
      motDePasse: hashedPassword,
      role: "user"
    });

    await newUser.save();

    res.status(201).json({ message: "Inscription réussie ✅" });

  } catch (err) {
    console.error("Erreur inscription:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// ================= LOGIN =================
router.post("/login", authLimiter, async (req, res) => {
  try {
    const { telephone, motDePasse } = req.body;

    if (!telephone || !motDePasse) {
      return res.status(400).json({ error: "Téléphone et mot de passe requis" });
    }

    const user = await User.findOne({ telephone: telephone.trim() });
    if (!user) {
      return res.status(400).json({ error: "Utilisateur non trouvé" });
    }

    const isMatch = await bcrypt.compare(motDePasse, user.motDePasse);
    if (!isMatch) {
      return res.status(400).json({ error: "Mot de passe incorrect" });
    }

    const token = jwt.sign(
      { id: user._id, telephone: user.telephone, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    res.json({
      message: "Connexion réussie ✅",
      token,
      user: {
        id: user._id,
        nom: user.nom,
        telephone: user.telephone,
        role: user.role
      },
    });

  } catch (err) {
    console.error("Erreur connexion:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;
