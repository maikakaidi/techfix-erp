import express from "express";
import Marque from "../models/Marque.js";
import jwt from "jsonwebtoken";
import checkAbonnement from "../middleware/checkAbonnement.js"; // ✅ correction

const router = express.Router();

// Middleware pour vérifier le token
function auth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Token manquant" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Token invalide" });
  }
}

// ➕ Ajouter une marque
router.post("/", auth, checkAbonnement, async (req, res) => {
  try {
    const marque = new Marque({ ...req.body, user: req.user.id });
    await marque.save();
    res.status(201).json(marque);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 📋 Récupérer toutes les marques de la boutique
router.get("/", auth, checkAbonnement, async (req, res) => {
  try {
    const marques = await Marque.find({ user: req.user.id });
    res.json(marques);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✏️ Modifier une marque
router.put("/:id", auth, checkAbonnement, async (req, res) => {
  try {
    const marque = await Marque.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true }
    );
    res.json(marque);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ❌ Supprimer une marque
router.delete("/:id", auth, checkAbonnement, async (req, res) => {
  try {
    await Marque.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    res.json({ message: "Marque supprimée ✅" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
