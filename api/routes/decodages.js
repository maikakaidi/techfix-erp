import express from "express";
import Decodage from "../models/Decodage.js";
import Finance from "../models/Finance.js";

const router = express.Router();

// Ajouter un décodage
router.post("/", async (req, res) => {
  try {
    const item = new Decodage({
      ...req.body,
      user: req.user.id
    });
    await item.save();
    res.status(201).json(item);
  } catch (err) {
    console.error("Erreur Decodage POST:", err.message);
    res.status(400).json({ error: err.message });
  }
});

// Lister avec filtres
router.get("/", async (req, res) => {
  try {
    const { search, periode, statut } = req.query;
    let query = { user: req.user.id };

    // Filtre recherche
    if (search) {
      query.$or = [
        { nomClient: { $regex: search, $options: "i" } },
        { modele: { $regex: search, $options: "i" } },
        { typeDecodage: { $regex: search, $options: "i" } }
      ];
    }

    // Filtre statut
    if (statut && statut !== "all") {
      query.statut = statut;
    }

    // Filtre période
    if (periode && periode !== "all") {
      const now = new Date();
      let start;
      if (periode === "day") {
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      } else if (periode === "month") {
        start = new Date(now.getFullYear(), now.getMonth(), 1);
      } else if (periode === "year") {
        start = new Date(now.getFullYear(), 0, 1);
      }
      query.date = { $gte: start };
    }

    const items = await Decodage.find(query).sort({ date: -1 });
    res.json(items);
  } catch (err) {
    console.error("Erreur Decodage GET:", err.message);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// Modifier
router.put("/:id", async (req, res) => {
  try {
    const item = await Decodage.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true }
    );
    if (!item) return res.status(404).json({ error: "Non trouvé" });
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Supprimer
router.delete("/:id", async (req, res) => {
  try {
    const item = await Decodage.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });
    if (!item) return res.status(404).json({ error: "Non trouvé" });
    res.json({ message: "Supprimé avec succès" });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// Valider Payé
router.patch("/:id/valider", async (req, res) => {
  try {
    const item = await Decodage.findOne({
      _id: req.params.id,
      user: req.user.id
    });
    if (!item) return res.status(404).json({ error: "Non trouvé" });

    item.statut = "Payé";
    await item.save();

    const finance = new Finance({
      type: "revenu",
      source: "Décodage",
      montant: item.prix,
      devise: item.devise,
      description: `Décodage ${item.marque} ${item.modele} - ${item.nomClient}`,
      user: req.user.id
    });
    await finance.save();

    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
