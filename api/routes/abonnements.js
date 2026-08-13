import express from "express";
import Abonnement from "../models/Abonnement.js";
import User from "../models/User.js";
import jwt from "jsonwebtoken";

const router = express.Router();

// ================= AUTH USER =================
function auth(req, res, next) {

  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      error: "Token manquant"
    });
  }

  try {

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.user = decoded;

    next();

  } catch (err) {

    return res.status(401).json({
      error: "Token invalide"
    });
  }
}

// ================= AUTH ADMIN =================
function adminAuth(req, res, next) {

  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      error: "Token manquant"
    });
  }

  try {

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    console.log("TOKEN ADMIN:", decoded);

    if (decoded.role !== "admin") {
      return res.status(403).json({
        error: "Accès refusé admin"
      });
    }

    req.user = decoded;

    next();

  } catch (err) {

    console.log(err);

    return res.status(401).json({
      error: "Token invalide"
    });
  }
}

// ================= STATUS =================
router.get("/me/status", auth, async (req, res) => {

  try {

    const abonnement = await Abonnement.findOne({
      user: req.user.id,
      actif: true
    }).sort({ createdAt: -1 });

    if (abonnement) {

      const maintenant = new Date();

      const expiration =
        new Date(abonnement.dateExpiration);

      const diff = expiration - maintenant;

      const joursRestants = Math.max(
        0,
        Math.ceil(diff / (1000 * 60 * 60 * 24))
      );

      return res.json({
        statut:
          joursRestants > 0
            ? "Actif"
            : "Expiré",

        joursRestants,
        dateExpiration: expiration,
        actif: joursRestants > 0
      });
    }

    const user =
      await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        error: "Utilisateur introuvable"
      });
    }

    const dateCreation =
      new Date(user.createdAt);

    const finEssai =
      new Date(dateCreation);

    finEssai.setDate(
      finEssai.getDate() + 7
    );

    const maintenant = new Date();

    const diff =
      finEssai - maintenant;

    const joursRestants = Math.max(
      0,
      Math.ceil(diff / (1000 * 60 * 60 * 24))
    );

    return res.json({
      statut:
        joursRestants > 0
          ? "Essai Gratuit"
          : "Expiré",

      joursRestants,
      dateExpiration: finEssai,
      actif: joursRestants > 0
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
});

// ================= ACTIVER =================
router.post("/:userId", adminAuth, async (req, res) => {

  try {

    const user =
      await User.findById(req.params.userId);

    if (!user) {
      return res.status(404).json({
        error: "Utilisateur introuvable"
      });
    }

    // Désactiver anciens abonnements
    await Abonnement.updateMany(
      { user: req.params.userId },
      { actif: false }
    );

    const dateDebut = new Date();

    const dateExpiration = new Date();

    dateExpiration.setFullYear(
      dateExpiration.getFullYear() + 1
    );

    const abonnement = new Abonnement({
      user: req.params.userId,
      dateDebut,
      dateExpiration,
      actif: true
    });

    await abonnement.save();

    res.json({
      message: "Abonnement activé ✅",
      abonnement
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
});

// ================= RENOUVELER =================
router.put("/:userId/renouveler", adminAuth, async (req, res) => {

  try {

    const abonnement =
      await Abonnement.findOne({
        user: req.params.userId
      }).sort({ createdAt: -1 });

    if (!abonnement) {
      return res.status(404).json({
        error: "Aucun abonnement"
      });
    }

    const nouvelleDate =
      new Date(abonnement.dateExpiration);

    nouvelleDate.setFullYear(
      nouvelleDate.getFullYear() + 1
    );

    abonnement.dateExpiration =
      nouvelleDate;

    abonnement.actif = true;

    await abonnement.save();

    res.json({
      message: "Abonnement renouvelé ✅"
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
});

export default router;
