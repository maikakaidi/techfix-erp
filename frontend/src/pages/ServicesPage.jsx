import React from "react";
import { Box, Typography, Button, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import "../styles/techfix.css";

const T = {
  bg:"#06101a", paper:"#0c1c2c", border:"#1a3050",
  accent:"#e65100", blue:"#2878c8", green:"#1d9468", text:"#ddd0b8", muted:"#486070",
};

const services = [
  {
    emoji: "🔓", title: "Service Décodage", color: T.blue,
    desc: "Déblocage opérateur, FRP, iCloud, contournement MDM et plus.",
    path: "/decodage",
    features: ["Déblocage opérateur réseau", "Suppression compte FRP/iCloud", "Bypass MDM/Activation Lock"],
  },
  {
    emoji: "🛠️", title: "Entretien Logiciel", color: T.green,
    desc: "Flash, Root, mise à jour, suppression de compte et bien plus.",
    path: "/entretien-logiciel",
    features: ["Flash ROM / Mise à jour firmware", "Root & personnalisation", "Suppression de compte Google"],
  },
];

function ServicesPage() {
  const navigate = useNavigate();

  return (
    <Box sx={{ p:3, bgcolor:T.bg, minHeight:"100vh" }} className="tf-fade-up">
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/dashboard")}
        sx={{ mb:3, color:T.muted, border:`1px solid ${T.border}`, "&:hover":{ borderColor:T.accent, color:T.accent } }}>
        ← Retour au Dashboard
      </Button>

      <Box sx={{ mb:4 }}>
        <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:900, fontSize:26, color:T.text }}>
          ⚙️ Plus de Services
        </Typography>
        <Typography sx={{ fontSize:13, color:T.muted, mt:0.5 }}>
          Services techniques avancés pour votre boutique
        </Typography>
      </Box>

      <Box sx={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(300px, 1fr))", gap:3 }}>
        {services.map(s => (
          <Paper key={s.path} sx={{
            p:4, bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3,
            cursor:"pointer", transition:"all 0.2s",
            "&:hover":{ borderColor:s.color+"60", transform:"translateY(-3px)", boxShadow:`0 12px 32px ${s.color}20` },
          }} onClick={() => navigate(s.path)}>
            <Box sx={{ width:54, height:54, borderRadius:3, bgcolor:s.color+"20", border:`1px solid ${s.color}30`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:26, mb:2 }}>
              {s.emoji}
            </Box>
            <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:700, fontSize:18, color:T.text, mb:1 }}>
              {s.title}
            </Typography>
            <Typography sx={{ color:T.muted, fontSize:13, mb:2.5, lineHeight:1.6 }}>
              {s.desc}
            </Typography>
            <Box sx={{ mb:3 }}>
              {s.features.map(f => (
                <Box key={f} sx={{ display:"flex", alignItems:"center", gap:1, mb:0.8 }}>
                  <Box sx={{ width:5, height:5, borderRadius:"50%", bgcolor:s.color, flexShrink:0 }} />
                  <Typography sx={{ fontSize:12, color:T.muted }}>{f}</Typography>
                </Box>
              ))}
            </Box>
            <Button variant="contained" fullWidth
              sx={{ bgcolor:s.color, fontWeight:700, "&:hover":{ filter:"brightness(1.15)" } }}>
              Accéder au service
            </Button>
          </Paper>
        ))}
      </Box>
    </Box>
  );
}

export default ServicesPage;
