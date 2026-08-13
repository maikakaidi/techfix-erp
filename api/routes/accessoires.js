import express from "express";
import Accessoire from "../models/Accessoire.js";
import Vente from "../models/Vente.js";
import Finance from "../models/Finance.js";

const router = express.Router();

// Ajouter un accessoire
router.post("/", async (req, res) => {
  try {
    const accessoire = new Accessoire({ 
      ...req.body, 
      user: req.user.id   // ← Très important
    });
    await accessoire.save();
    res.status(201).json(accessoire);
  } catch (err) {
    console.error("Erreur ajout Accessoire:", err);
    res.status(400).json({ 
      error: err.message,
      details: err.errors 
    });
  }
});

// Vendre un accessoire
router.patch("/:id/vendre", async (req, res) => {
  try {
    const accessoire = await Accessoire.findOne({ 
      _id: req.params.id, 
      user: req.user.id 
    });
    if (!accessoire) return res.status(404).json({ error: "Produit introuvable" });

    if (accessoire.stock > 0) accessoire.stock -= 1;
    await accessoire.save();

    const vente = new Vente({
      produitType: "accessoire",
      produitId: accessoire._id,
      marque: accessoire.marque,
      nom: accessoire.nom,
      quantite: 1,
      prixTotal: accessoire.prix,
      devise: accessoire.devise,
      user: req.user.id
    });
    await vente.save();

    const finance = new Finance({
      type: "revenu",
      source: "Vente",
      montant: accessoire.prix,
      devise: accessoire.devise,
      description: `Vente ${accessoire.nom}`,
      user: req.user.id
    });
    await finance.save();

    res.json(accessoire);
  } catch (err) {
    console.error("Erreur vente accessoire:", err);
    res.status(400).json({ error: err.message });
  }
});

// Ajouter stock
router.patch("/:id/ajouter", async (req, res) => {
  try {
    const accessoire = await Accessoire.findOne({ 
      _id: req.params.id, 
      user: req.user.id 
    });
    if (!accessoire) return res.status(404).json({ error: "Produit introuvable" });

    accessoire.stock += 1;
    await accessoire.save();
    res.json(accessoire);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Modifier
router.put("/:id", async (req, res) => {
  try {
    const updated = await Accessoire.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Produit introuvable" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Supprimer
router.delete("/:id", async (req, res) => {
  try {
    const result = await Accessoire.findOneAndDelete({ 
      _id: req.params.id, 
      user: req.user.id 
    });
    if (!result) return res.status(404).json({ error: "Produit introuvable" });
    res.json({ message: "Supprimé" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Lister
router.get("/", async (req, res) => {
  try {
    const { marque } = req.query;
    const query = { user: req.user.id };
    if (marque) query.marque = marque;

    const list = await Accessoire.find(query);
    res.json(list);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
