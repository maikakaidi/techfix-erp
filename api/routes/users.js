import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import checkAbonnement from "../middleware/checkAbonnement.js"; // ✅ correction

const router = express.Router();

// ➕ Inscription
router.post("/register", checkAbonnement, async (req, res) => {
  try {
    const { nomBoutique, email, motDePasse } = req.body;
    const hashedPassword = await bcrypt.hash(motDePasse, 10);
    const user = new User({ nomBoutique, email, motDePasse: hashedPassword });
    await user.save();
    res.status(201).json({ message: "Boutique créée ✅" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 🔑 Connexion
router.post("/login", checkAbonnement, async (req, res) => {
  try {
    const { email, motDePasse } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "Utilisateur introuvable" });

    const isMatch = await bcrypt.compare(motDePasse, user.motDePasse);
    if (!isMatch) return res.status(400).json({ error: "Mot de passe incorrect" });

    // Vérifier abonnement
    if (!user.abonnementActif) {
      return res.status(403).json({ error: "Abonnement expiré ❌" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
