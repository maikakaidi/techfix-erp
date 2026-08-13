import React from "react";
import { Box, Typography, Button, Paper, Link } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import EmailIcon from "@mui/icons-material/Email";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import { useNavigate } from "react-router-dom";
import "../styles/techfix.css";

const T = {
  bg:"#06101a", paper:"#0c1c2c", border:"#1a3050",
  accent:"#e65100", green:"#1d9468", blue:"#2878c8", text:"#ddd0b8", muted:"#486070",
};

const Section = ({ icon, title, children, color }) => (
  <Paper sx={{ p:3, mb:3, bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3 }}>
    <Box sx={{ display:"flex", alignItems:"center", gap:1.5, mb:2 }}>
      <Box sx={{ width:36, height:36, borderRadius:2, bgcolor:color+"20", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>{icon}</Box>
      <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:700, fontSize:16, color:T.text }}>{title}</Typography>
    </Box>
    {children}
  </Paper>
);

function HelpPage() {
  const navigate = useNavigate();

  return (
    <Box sx={{ p:3, bgcolor:T.bg, minHeight:"100vh" }} className="tf-fade-up">
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/dashboard")}
        sx={{ mb:3, color:T.muted, border:`1px solid ${T.border}`, "&:hover":{ borderColor:T.accent, color:T.accent } }}>
        ← Retour au Dashboard
      </Button>

      <Box sx={{ display:"flex", alignItems:"center", gap:2, mb:4 }}>
        <Box sx={{ width:48, height:48, borderRadius:3, bgcolor:T.blue+"20", display:"flex", alignItems:"center", justifyContent:"center" }}>
          <HelpOutlineIcon sx={{ color:T.blue, fontSize:26 }} />
        </Box>
        <Box>
          <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:900, fontSize:26, color:T.text }}>Page d'Aide</Typography>
          <Typography sx={{ fontSize:12, color:T.muted }}>Guide d'utilisation de l'API TechFix</Typography>
        </Box>
      </Box>

      <Section icon="🚀" title="Comment utiliser l'API TechFix" color={T.accent}>
        <Typography sx={{ color:T.muted, fontSize:13, lineHeight:1.8, mb:2 }}>
          Cette API permet aux boutiques de gérer leurs ventes, réparations, accessoires et finances de manière centralisée.
        </Typography>
        {[
          "Créer un compte et se connecter avec vos identifiants.",
          "Accéder au Dashboard pour gérer vos marques et produits.",
          "Utiliser les pages Ventes et Réparations pour suivre vos activités.",
          "Exporter vos données en PDF pour archivage ou partage.",
        ].map((step, i) => (
          <Box key={i} sx={{ display:"flex", alignItems:"flex-start", gap:1.5, mb:1 }}>
            <Box sx={{ width:22, height:22, borderRadius:"50%", bgcolor:T.accent+"20", border:`1px solid ${T.accent}40`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, color:T.accent, fontWeight:700, flexShrink:0, mt:0.2 }}>{i+1}</Box>
            <Typography sx={{ color:T.text, fontSize:13 }}>{step}</Typography>
          </Box>
        ))}
      </Section>

      <Section icon="📎" title="Guide complet en PDF" color={T.blue}>
        <Typography sx={{ color:T.muted, fontSize:13, mb:2 }}>
          Vous pouvez télécharger le guide utilisateur complet ici :
        </Typography>
        <Button variant="contained" startIcon={<PictureAsPdfIcon />}
          component={Link} href="/guide.pdf" target="_blank"
          sx={{ bgcolor:"#b83838", fontWeight:700, "&:hover":{ bgcolor:"#900e0e" } }}>
          Télécharger le Guide PDF
        </Button>
      </Section>

      <Section icon="📞" title="Besoin d'aide ?" color={T.green}>
        <Typography sx={{ color:T.muted, fontSize:13, mb:2 }}>
          Vous pouvez nous contacter directement :
        </Typography>
        <Box sx={{ display:"flex", flexDirection:"column", gap:1.5 }}>
          <Button variant="outlined" startIcon={<WhatsAppIcon />}
            component={Link} href="https://wa.me/92666942" target="_blank"
            sx={{ color:"#25d366", borderColor:"#25d36650", justifyContent:"flex-start", "&:hover":{ bgcolor:"#25d36615", borderColor:"#25d366" } }}>
            WhatsApp : 92666942
          </Button>
          <Button variant="outlined" startIcon={<EmailIcon />}
            component={Link} href="mailto:barebarinformatique@gmail.com"
            sx={{ color:T.blue, borderColor:T.blue+"50", justifyContent:"flex-start", "&:hover":{ bgcolor:T.blue+"15", borderColor:T.blue } }}>
            barebarinformatique@gmail.com
          </Button>
        </Box>
      </Section>
    </Box>
  );
}

export default HelpPage;
