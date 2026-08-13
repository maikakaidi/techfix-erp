import jwt from "jsonwebtoken";

export const authMiddleware = (req, res, next) => {
  try {
    // Récupérer le header Authorization
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: "Accès refusé : token manquant ❌" });
    }

    // Format attendu : "Bearer <token>"
    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({ error: "Accès refusé : token invalide ❌" });
    }

    // Vérifier le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, telephone }
    next();
  } catch (err) {
    console.error("Erreur middleware auth:", err);
    return res.status(401).json({ error: "Token invalide ou expiré ❌" });
  }
};
