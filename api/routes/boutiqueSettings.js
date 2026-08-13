import express from "express";
import BoutiqueSettings from "../models/BoutiqueSettings.js";
import bcrypt from "bcryptjs";

const router = express.Router();

/* Récupérer ou créer paramètres utilisateur */
router.get("/", async (req, res) => {
  try {
    let settings = await BoutiqueSettings.findOne({
      user: req.user.id
    });

    if (!settings) {
      settings = await BoutiqueSettings.create({
        user: req.user.id,
        nomBoutique: "TechFix Boutique",
        logo: "",
        password: await bcrypt.hash("123456", 10)
      });
    }

    res.json(settings);

  } catch (err) {
    console.error("Erreur GET boutique settings:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

/* Modifier nom + logo */
router.put("/", async (req, res) => {
  try {
    const { nomBoutique, logo } = req.body;

    let settings = await BoutiqueSettings.findOne({
      user: req.user.id
    });

    if (!settings) {
      settings = new BoutiqueSettings({
        user: req.user.id,
        nomBoutique: nomBoutique || "TechFix Boutique",
        logo: logo || "",
        password: await bcrypt.hash("123456", 10)
      });
    } else {
      if (nomBoutique !== undefined) settings.nomBoutique = nomBoutique;
      if (logo !== undefined) settings.logo = logo;
    }

    await settings.save();

    res.json(settings);

  } catch (err) {
    console.error("Erreur PUT boutique settings:", err);
    res.status(400).json({ error: err.message });
  }
});

/* Changer mot de passe */
router.put("/password", async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const settings = await BoutiqueSettings.findOne({
      user: req.user.id
    });

    if (!settings) {
      return res.status(404).json({ error: "Paramètres introuvables" });
    }

    const isMatch = await bcrypt.compare(
      oldPassword,
      settings.password
    );

    if (!isMatch) {
      return res.status(400).json({
        error: "Ancien mot de passe incorrect"
      });
    }

    settings.password = await bcrypt.hash(newPassword, 10);

    await settings.save();

    res.json({
      message: "Mot de passe modifié"
    });

  } catch (err) {
    console.error("Erreur password:", err);
    res.status(400).json({ error: err.message });
  }
});

export default router;
