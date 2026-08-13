// 📁 server.js
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import rateLimit from "express-rate-limit";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

import auth from "./middleware/auth.js";
import checkAbonnement from "./middleware/checkAbonnement.js";

import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import marqueRoutes from "./routes/marques.js";
import modeleRoutes from "./routes/modeles.js";
import accessoireRoutes from "./routes/accessoires.js";
import venteRoutes from "./routes/ventes.js";
import reparationRoutes from "./routes/reparations.js";
import financeRoutes from "./routes/finances.js";
import adminDashboardRoutes from "./routes/adminDashboard.js";
import boutiqueSettingsRoutes from "./routes/boutiqueSettings.js";
import adminSettingsRoutes from "./routes/adminSettings.js";
import abonnementRoutes from "./routes/abonnements.js";
import decodageRoutes from "./routes/decodages.js";
import entretienRoutes from "./routes/entretien-logiciel.js";

dotenv.config();

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Derrière un proxy (Render), on garde la vraie IP du client
app.set("trust proxy", 1);

/* ================= SECURITY HEADERS ================= */
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));

/* ================= COMPRESSION ================= */
app.use(compression());

/* ================= RATE LIMITING GLOBAL ================= */
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: { error: "Trop de requêtes, réessayez plus tard." },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(globalLimiter);

/* ================= CORS ================= */
const allowedOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean)
  : ["http://localhost:3000", "http://localhost:5000"];

app.use(cors((req, callback) => {
  const origin = req.headers.origin;

  // Autorise les requêtes "même origine" (le frontend est servi par l'API)
  const sameOrigin = (() => {
    if (!origin) return true;
    try {
      return new URL(origin).host === req.headers.host;
    } catch {
      return false;
    }
  })();

  if (!origin || allowedOrigins.includes(origin) || sameOrigin) {
    callback(null, {
      origin: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
      allowedHeaders: ["Content-Type", "Authorization"],
      credentials: true,
    });
  } else {
    callback(new Error("Non autorisé par CORS"));
  }
}));

app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));

/* ================= MONGODB ================= */
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté");
  } catch (error) {
    console.error("❌ Erreur MongoDB:", error.message);
    setTimeout(connectDB, 5000);
  }
};
connectDB();

/* ================= ROUTES PUBLIQUES ================= */
app.use("/api/auth", authRoutes);
app.use("/api/health", (req, res) => {
  res.json({
    status: "ok",
    mongo: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    uptime: process.uptime(),
  });
});

/* ================= ROUTES PROTÉGÉES ================= */
app.use("/api/users", auth, userRoutes);
app.use("/api/marques", auth, checkAbonnement, marqueRoutes);
app.use("/api/modeles", auth, checkAbonnement, modeleRoutes);
app.use("/api/accessoires", auth, checkAbonnement, accessoireRoutes);
app.use("/api/ventes", auth, checkAbonnement, venteRoutes);
app.use("/api/reparations", auth, checkAbonnement, reparationRoutes);
app.use("/api/finances", auth, checkAbonnement, financeRoutes);
app.use("/api/decodages", auth, checkAbonnement, decodageRoutes);
app.use("/api/entretien-logiciel", auth, checkAbonnement, entretienRoutes);
app.use("/api/boutique-settings", auth, checkAbonnement, boutiqueSettingsRoutes);
app.use("/api/admin-settings", auth, adminSettingsRoutes);
app.use("/api/abonnements", auth, abonnementRoutes);
app.use("/api/admin-dashboard", auth, adminDashboardRoutes);

/* ================= ROUTES LÉGUÉES (sans préfixe /api) ================= */
app.use("/auth", authRoutes);
app.use("/users", auth, userRoutes);
app.use("/marques", auth, checkAbonnement, marqueRoutes);
app.use("/modeles", auth, checkAbonnement, modeleRoutes);
app.use("/accessoires", auth, checkAbonnement, accessoireRoutes);
app.use("/ventes", auth, checkAbonnement, venteRoutes);
app.use("/reparations", auth, checkAbonnement, reparationRoutes);
app.use("/finances", auth, checkAbonnement, financeRoutes);
app.use("/decodages", auth, checkAbonnement, decodageRoutes);
app.use("/entretien-logiciel", auth, checkAbonnement, entretienRoutes);
app.use("/boutique-settings", auth, checkAbonnement, boutiqueSettingsRoutes);
app.use("/admin-settings", auth, adminSettingsRoutes);
app.use("/abonnements", auth, abonnementRoutes);
app.use("/admin-dashboard", auth, adminDashboardRoutes);

/* ================= SERVIR LE FRONTEND (production) ================= */
const frontendDist = path.resolve(__dirname, "../frontend/build");
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist, {
    setHeaders: (res, filePath) => {
      if (filePath.includes("static/")) {
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      } else {
        res.setHeader("Cache-Control", "public, max-age=3600");
      }
    },
  }));
  // SPA fallback pour React Router (sauf /api)
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api")) {
      return next();
    }
    res.sendFile(path.join(frontendDist, "index.html"));
  });
}

/* ================= 404 & ERROR ================= */
app.use((req, res) => {
  res.status(404).json({ error: "Route non trouvée" });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error("Erreur serveur :", err);
  const status = err.status || err.statusCode || 500;
  const message = status === 500 && process.env.NODE_ENV === "production"
    ? "Erreur interne du serveur"
    : err.message;
  res.status(status).json({ error: message });
});

/* ================= START ================= */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Serveur lancé sur port ${PORT}`));
