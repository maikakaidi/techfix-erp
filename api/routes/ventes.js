import express from "express";
import Vente from "../models/Vente.js";

const router = express.Router();

// Lister les ventes avec filtres
router.get("/", async (req, res) => {
  try {
    const { marque, search, periode } = req.query;
    let query = { user: req.user.id };   // ← Isolation importante

    if (marque) query.marque = marque;
    if (search) {
      query.$or = [
        { nom: { $regex: search, $options: "i" } },
        { marque: { $regex: search, $options: "i" } }
      ];
    }

    // Filtre par période
    if (periode && periode !== "all") {
      const now = new Date();
      let startDate = new Date();

      if (periode === "day") startDate.setHours(0, 0, 0, 0);
      else if (periode === "month") {
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);
      } else if (periode === "year") {
        startDate.setMonth(0, 1);
        startDate.setHours(0, 0, 0, 0);
      }

      query.date = { $gte: startDate };
    }

    const ventes = await Vente.find(query).sort({ date: -1 });
    res.json(ventes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// Supprimer une vente
router.delete("/:id", async (req, res) => {
  try {
    const vente = await Vente.findOneAndDelete({ 
      _id: req.params.id, 
      user: req.user.id 
    });
    if (!vente) return res.status(404).json({ error: "Vente non trouvée" });
    
    res.json({ message: "Vente supprimée avec succès" });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;
