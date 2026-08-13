import express from "express";
import AdminSettings from "../models/AdminSettings.js";
import jwt from "jsonwebtoken";

const router = express.Router();

// ================= ADMIN AUTH =================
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
        error: "Accès réservé admin"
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

// ================= ENVOYER PROMOTION =================
router.post(
  "/promotion",
  adminAuth,
  async (req, res) => {

    try {

      const { messagePromotion } = req.body;

      // 🔥 supprimer ancien message
      await AdminSettings.deleteMany();

      // 🔥 créer nouveau message
      const newMessage =
        new AdminSettings({
          messagePromotion
        });

      await newMessage.save();

      res.json({
        success: true,
        message: "Promotion enregistrée"
      });

    } catch (err) {

      console.error(err);

      res.status(500).json({
        error: err.message
      });
    }
  }
);

// ================= RECUPERER PROMOTION =================

router.get("/promotion", async (req, res) => {
  try {
    const message = await AdminSettings.findOne().sort({ createdAt: -1 });

    if (!message) {
      return res.json({ messagePromotion: "" });
    }

    res.json({ messagePromotion: message.messagePromotion });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
