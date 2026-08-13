import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import Abonnement from "../models/Abonnement.js";

const router = express.Router();

// ================= AUTH ADMIN =================
function adminAuth(req, res, next) {

  const token =
    req.headers.authorization?.split(" ")[1];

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

    if (decoded.role !== "admin") {
      return res.status(403).json({
        error: "Accès refusé"
      });
    }

    req.user = decoded;

    next();

  } catch (err) {

    return res.status(401).json({
      error: "Token invalide"
    });
  }
}

// ================= DASHBOARD =================
router.get("/", adminAuth, async (req, res) => {

  try {

    const totalBoutiques =
      await User.countDocuments({
        role: "user"
      });

    const abonnements =
      await Abonnement.find()
      .populate("user");

    const users =
      await User.find({
        role: "user"
      });

    const boutiques = users.map(user => {

      const abonnement = abonnements.find(
        ab =>
          ab.user?._id.toString() ===
          user._id.toString()
      );

      let joursRestants = 0;

      if (abonnement) {

        const diff =
          new Date(abonnement.dateExpiration)
          - new Date();

        joursRestants =
          Math.max(
            0,
            Math.ceil(
              diff / (1000 * 60 * 60 * 24)
            )
          );

      } else {

        const dateCreation =
          new Date(user.createdAt);

        const finEssai =
          new Date(dateCreation);

        finEssai.setDate(
          finEssai.getDate() + 7
        );

        const diff =
          finEssai - new Date();

        joursRestants =
          Math.max(
            0,
            Math.ceil(
              diff / (1000 * 60 * 60 * 24)
            )
          );
      }

      return {
        _id: user._id,
        nom: user.nom,
        telephone: user.telephone,
        joursRestants
      };
    });

    res.json({
      totalBoutiques,
      boutiques
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
});

// ================= RESET PASSWORD =================
router.put(
  "/reset-password/:id",
  adminAuth,
  async (req, res) => {

    try {

      const hash =
        await bcrypt.hash("123456", 10);

      await User.findByIdAndUpdate(
        req.params.id,
        {
          motDePasse: hash
        }
      );

      res.json({
        message:
          "Mot de passe réinitialisé"
      });

    } catch (err) {

      res.status(500).json({
        error: err.message
      });
    }
  }
);

// ================= DELETE USER =================
router.delete(
  "/user/:id",
  adminAuth,
  async (req, res) => {

    try {

      await User.findByIdAndDelete(
        req.params.id
      );

      res.json({
        message:
          "Boutique supprimée"
      });

    } catch (err) {

      res.status(500).json({
        error: err.message
      });
    }
  }
);

export default router;
