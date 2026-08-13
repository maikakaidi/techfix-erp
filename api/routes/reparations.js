// routes/reparations.js
import express from "express";
import Reparation from "../models/Reparation.js";
import Finance from "../models/Finance.js";

const router = express.Router();


// ================= AJOUTER =================
router.post("/", async (req, res) => {
  try {
    const reparation = new Reparation({
      ...req.body,
      user: req.user.id
    });

    await reparation.save();
    res.status(201).json(reparation);

  } catch (err) {
    console.error("Erreur ajout réparation:", err);
    res.status(400).json({ error: err.message });
  }
});


// ================= LISTER =================
router.get("/", async (req, res) => {
  try {
    const { marque, search, statut } = req.query;

    let query = {
      user: req.user.id
    };

    if (marque) query.marque = marque;
    if (statut && statut !== "all") query.statut = statut;

    if (search) {
      query.$or = [
        { modele: { $regex: search, $options: "i" } },
        { nomClient: { $regex: search, $options: "i" } },
        { panne: { $regex: search, $options: "i" } }
      ];
    }

    const reparations = await Reparation.find(query).sort({
      dateEntree: -1
    });

    res.json(reparations);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});


// ================= MODIFIER =================
router.put("/:id", async (req, res) => {
  try {
    const reparation = await Reparation.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      req.body,
      { new: true }
    );

    if (!reparation) {
      return res.status(404).json({
        error: "Réparation introuvable"
      });
    }

    res.json(reparation);

  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// ================= SUPPRIMER =================
router.delete("/:id", async (req, res) => {
  try {
    const reparation = await Reparation.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!reparation) {
      return res.status(404).json({
        error: "Réparation introuvable"
      });
    }

    res.json({
      message: "Réparation supprimée avec succès"
    });

  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});


// ================= VALIDER =================
router.patch("/:id/valider", async (req, res) => {
  try {
    const reparation = await Reparation.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!reparation) {
      return res.status(404).json({
        error: "Réparation introuvable"
      });
    }

    reparation.statut = "Payé";
    reparation.dateSortie = new Date();

    await reparation.save();

    const finance = new Finance({
      type: "revenu",
      source: "Réparation",
      montant: reparation.prixReparation,
      devise: reparation.devise,
      description:
        `Réparation ${reparation.marque} ${reparation.modele} - ${reparation.nomClient}`,
      user: req.user.id
    });

    await finance.save();

    res.json(reparation);

  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
});

export default router;
