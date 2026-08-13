import React, { useEffect, useState } from "react";
import {
  Box, Typography, Card, Button, Chip, Divider, CircularProgress
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import DiamondIcon from "@mui/icons-material/Diamond";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api from "../axiosConfig";
import "../styles/techfix.css";

const T = {
  bg:"#06101a", paper:"#0c1c2c", card:"#0f1e30", border:"#1a3050",
  accent:"#e65100", purple:"#7848c8", green:"#1d9468", red:"#b83838",
  gold:"#d4921a", text:"#ddd0b8", muted:"#486070",
};

function AbonnementPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [abonnement, setAbonnement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/abonnements/me/status");
        setAbonnement(res.data);
      } catch { setError("Erreur chargement abonnement"); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return (
    <Box sx={{ height:"100vh", display:"flex", justifyContent:"center", alignItems:"center", bgcolor:T.bg }}>
      <CircularProgress sx={{ color:T.accent }} />
    </Box>
  );

  if (error) return (
    <Box sx={{ p:4, bgcolor:T.bg, minHeight:"100vh" }}>
      <Typography sx={{ color:T.red }}>{error}</Typography>
    </Box>
  );

  const statutColor = abonnement?.statut === "Actif" ? T.green : abonnement?.statut === "Essai Gratuit" ? T.gold : T.red;
  const jours = Number(abonnement?.joursRestants || 0);
  const pct = Math.min(100, Math.round((jours / 365) * 100));

  return (
    <Box sx={{ p:3, bgcolor:T.bg, minHeight:"100vh" }} className="tf-fade-up">
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/dashboard")}
        sx={{ mb:3, color:T.muted, border:`1px solid ${T.border}`, "&:hover":{ borderColor:T.accent, color:T.accent } }}>
        {t("retour")}
      </Button>

      <Box sx={{ display:"flex", alignItems:"center", gap:2, mb:4 }}>
        <Box sx={{ width:48, height:48, borderRadius:3, bgcolor:T.purple+"20", display:"flex", alignItems:"center", justifyContent:"center" }}>
          <DiamondIcon sx={{ color:T.purple, fontSize:24 }} />
        </Box>
        <Box>
          <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:900, fontSize:26, color:T.text }}>
            {t("abonnementPremium")}
          </Typography>
          <Typography sx={{ fontSize:12, color:T.muted }}>Gérez votre abonnement TechFix</Typography>
        </Box>
      </Box>

      {/* Statut card */}
      <Box sx={{ p:3, mb:3, borderRadius:3, border:`1px solid ${statutColor}40`, background:`linear-gradient(135deg, ${statutColor}12, ${T.paper})`, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <Box>
          <Typography sx={{ fontSize:11, color:T.muted, fontWeight:700, letterSpacing:"0.08em", mb:1 }}>STATUT</Typography>
          <Chip label={abonnement?.statut || "Inconnu"} sx={{ bgcolor:statutColor+"20", color:statutColor, border:`1px solid ${statutColor}40`, fontWeight:700, fontSize:13 }} />
        </Box>
        <Box sx={{ textAlign:"right" }}>
          <Typography sx={{ fontSize:11, color:T.muted, fontWeight:700, letterSpacing:"0.08em", mb:0.5 }}>JOURS RESTANTS</Typography>
          <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:900, fontSize:36, color:statutColor }}>{jours}</Typography>
        </Box>
      </Box>

      {/* Progress bar */}
      <Box sx={{ mb:3 }}>
        <Box sx={{ display:"flex", justifyContent:"space-between", mb:1 }}>
          <Typography sx={{ fontSize:12, color:T.muted }}>Progression de l'abonnement</Typography>
          <Typography sx={{ fontSize:12, color:statutColor, fontWeight:600 }}>{pct}%</Typography>
        </Box>
        <Box sx={{ height:6, bgcolor:T.border, borderRadius:3, overflow:"hidden" }}>
          <Box sx={{ height:"100%", width:`${pct}%`, bgcolor:statutColor, borderRadius:3, transition:"width 0.5s" }} />
        </Box>
      </Box>

      {/* Info card */}
      <Card sx={{ p:3, mb:3, bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3 }}>
        <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:700, fontSize:18, color:T.gold, mb:0.5 }}>
          30 000 FCFA / an
        </Typography>
        <Typography sx={{ fontSize:12, color:T.muted }}>
          📅 Expiration :{" "}
          <strong style={{ color:T.text }}>
            {abonnement?.dateExpiration ? new Date(abonnement.dateExpiration).toLocaleDateString() : "--"}
          </strong>
        </Typography>

        <Divider sx={{ my:2.5, borderColor:T.border }} />

        <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:700, fontSize:15, color:T.text, mb:1.5 }}>
          💳 {t("moyensPaiement")}
        </Typography>
        <Box sx={{ display:"flex", flexWrap:"wrap", gap:1 }}>
          {["Airtel Money","Orange Money","Amana","Nita"].map(m => (
            <Chip key={m} label={m} size="small" sx={{ bgcolor:T.border, color:T.muted, border:`1px solid ${T.border+"80"}` }} />
          ))}
        </Box>

        <Divider sx={{ my:2.5, borderColor:T.border }} />

        <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:700, fontSize:15, color:T.text, mb:1.5 }}>
          📞 {t("contactRapide")}
        </Typography>
        <Button variant="contained" startIcon={<WhatsAppIcon />}
          onClick={() => window.open("https://wa.me/22792666942","_blank")}
          sx={{ bgcolor:"#25d366", fontWeight:700, mb:2, "&:hover":{ bgcolor:"#1aab50" } }}>
          WhatsApp
        </Button>
        <Typography sx={{ fontSize:13, color:T.muted }}>
          📧 barebarinformatique@gmail.com
        </Typography>
      </Card>
    </Box>
  );
}

export default AbonnementPage;
