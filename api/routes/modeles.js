import express from "express";
import Modele from "../models/Modele.js";
import Vente from "../models/Vente.js";
import Finance from "../models/Finance.js";

const router = express.Router();

// Ajouter un portable
router.post("/", async (req, res) => {
  try {
    const modele = new Modele({ ...req.body, user: req.user.id });
    await modele.save();
    res.status(201).json(modele);
  } catch (err) {
    console.error("Erreur ajout Modele:", err);
    res.status(400).json({ error: err.message, details: err.errors });
  }
});

// Vendre un portable
router.patch("/:id/vendre", async (req, res) => {
  try {
    const modele = await Modele.findOne({ _id: req.params.id, user: req.user.id });
    if (!modele) return res.status(404).json({ error: "Produit introuvable" });

    if (modele.stock > 0) modele.stock -= 1;
    await modele.save();

    const vente = new Vente({
      produitType: "modele",
      produitId: modele._id,
      marque: modele.marque,
      nom: modele.nom,
      quantite: 1,
      prixTotal: modele.prix,
      devise: modele.devise,
      user: req.user.id
    });
    await vente.save();

    const finance = new Finance({
      type: "revenu",
      source: "Vente",
      montant: modele.prix,
      devise: modele.devise,
      description: `Vente ${modele.nom}`,
      user: req.user.id
    });
    await finance.save();

    res.json(modele);
  } catch (err) {
    console.error("Erreur vente modele:", err);
    res.status(400).json({ error: err.message });
  }
});

// Ajouter stock
router.patch("/:id/ajouter", async (req, res) => {
  try {
    const modele = await Modele.findOne({ _id: req.params.id, user: req.user.id });
    if (!modele) return res.status(404).json({ error: "Produit introuvable" });

    modele.stock += 1;
    await modele.save();
    res.json(modele);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Modifier
router.put("/:id", async (req, res) => {
  try {
    const updated = await Modele.findOneAndUpdate(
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
    const result = await Modele.findOneAndDelete({ _id: req.params.id, user: req.user.id });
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

    const list = await Modele.find(query);
    res.json(list);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
