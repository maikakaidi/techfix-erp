import jwt from "jsonwebtoken";

export default function auth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Token manquant ❌" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      _id: decoded.id,
      id: decoded.id,
      role: decoded.role,
      telephone: decoded.telephone
    };

    next();

  } catch (err) {
    res.status(401).json({ error: "Token invalide ❌" });
  }
}
