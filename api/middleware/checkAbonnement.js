import User from "../models/User.js";
import Abonnement from "../models/Abonnement.js";

export default async function checkAbonnement(req, res, next) {
  try {
    // 🔥 Admin passe toujours
    if (req.user.role === "admin") {
      return next();
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ error: "Utilisateur introuvable" });
    }

    // ✅ Vérifier abonnement actif
    const abonnement = await Abonnement.findOne({
      user: user._id,
      actif: true
    }).sort({ createdAt: -1 });

    if (abonnement) {
      const maintenant = new Date();
      if (maintenant <= abonnement.dateExpiration) {
        return next();
      }
    }

    // ✅ Vérifier période essai 7 jours
    const maintenant = new Date();
    const difference = maintenant - new Date(user.essaiDebut);
    const joursEssai = difference / (1000 * 60 * 60 * 24);

    if (joursEssai <= 7) {
      return next();
    }

    return res.status(403).json({
      error: "Votre période d'essai de 7 jours est terminée. Veuillez prendre un abonnement."
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
}
