import express from "express";
import Finance from "../models/Finance.js";

const router = express.Router();

const VALID_SOURCES = ["Vente", "Réparation", "Décodage", "Entretien Logiciel", "Autre"];

// ===============================
// LISTER LES FINANCES (CONFIDENTIEL)
// ===============================
router.get("/", async (req, res) => {
  try {
    const { periode, type } = req.query;

    // 🔒 Chaque boutique voit seulement ses données
    let query = { user: req.user.id };

    if (type && type !== "all") {
      query.type = type;
    }

    if (periode && periode !== "all") {
      let startDate = new Date();

      if (periode === "day") {
        startDate.setHours(0, 0, 0, 0);
      }
      else if (periode === "month") {
        startDate = new Date(
          startDate.getFullYear(),
          startDate.getMonth(),
          1
        );
      }
      else if (periode === "year") {
        startDate = new Date(
          startDate.getFullYear(),
          0,
          1
        );
      }

      query.date = { $gte: startDate };
    }

    const finances = await Finance.find(query).sort({ date: -1 });

    // Agrégats pour le dashboard financier
    const totalRevenus = finances
      .filter((f) => f.type === "revenu")
      .reduce((s, f) => s + (f.montant || 0), 0);
    const totalDepenses = finances
      .filter((f) => f.type === "depense")
      .reduce((s, f) => s + (f.montant || 0), 0);

    res.json({
      transactions: finances,
      totalRevenus,
      totalDepenses,
      solde: totalRevenus - totalDepenses,
    });

  } catch (err) {
    console.error("Erreur finances GET:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// ===============================
// AJOUT MANUEL FINANCE (revenu / dépense)
// ===============================
router.post("/", async (req, res) => {
  try {
    const { type, source, montant, description, date } = req.body;

    if (!["revenu", "depense"].includes(type)) {
      return res.status(400).json({ error: "Type invalide (revenu ou depense)" });
    }
    if (!VALID_SOURCES.includes(source)) {
      return res.status(400).json({ error: "Source invalide" });
    }
    if (typeof montant !== "number" || !isFinite(montant) || montant <= 0) {
      return res.status(400).json({ error: "Montant invalide" });
    }
    if (!description || typeof description !== "string" || description.trim().length === 0) {
      return res.status(400).json({ error: "Description requise" });
    }

    const finance = new Finance({
      type,
      source,
      montant,
      description: description.trim(),
      date: date ? new Date(date) : new Date(),
      user: req.user.id // 🔒 confidentialité
    });

    await finance.save();

    res.status(201).json(finance);

  } catch (err) {
    console.error("Erreur finances POST:", err);
    res.status(400).json({ error: err.message });
  }
});

// ===============================
// SUPPRIMER UNE TRANSACTION
// ===============================
router.delete("/:id", async (req, res) => {
  try {
    const finance = await Finance.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!finance) {
      return res.status(404).json({ error: "Transaction non trouvée" });
    }
    res.json({ message: "Transaction supprimée" });
  } catch (err) {
    console.error("Erreur finances DELETE:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;
