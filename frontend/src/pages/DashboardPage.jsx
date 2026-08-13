import React, { useState, useEffect } from "react";
import {
  AppBar, Toolbar, Typography, IconButton, Drawer, List, ListItemButton,
  ListItemText, Box, Button, BottomNavigation, BottomNavigationAction,
  Select, MenuItem, Divider
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import HomeIcon from "@mui/icons-material/Home";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import SubscriptionsIcon from "@mui/icons-material/Subscriptions";
import SettingsIcon from "@mui/icons-material/Settings";
import CloseIcon from "@mui/icons-material/Close";
import { useNavigate } from "react-router-dom";
import api from "../axiosConfig";
import { useTranslation } from "react-i18next";
import "../styles/techfix.css";

const T = {
  bg: "#06101a", sidebar: "#091522", card: "#0c1c2c", border: "#1a3050",
  accent: "#e65100", blue: "#2878c8", green: "#1d9468", red: "#b83838",
  text: "#ddd0b8", muted: "#486070",
};

const marques = [
  "Samsung","Nokia","Apple","Huawei","Oppo","Vivo","Tecno","LG","Lenovo",
  "Xiaomi","Realme","Honor","Condor","Poco","Google Pixel","Motorola",
  "Xendo x","Sony","OnePlus","Crosscall","Oukitel","Itel","Asus","GSM",
  "Hp","Compaq","Canon","Laptop","T-Mobile",
];

const marqueColors = ["#e65100","#2878c8","#1d9468","#7848c8","#d4921a","#1890a0"];

const NAV_ITEMS = [
  { label: "accueil",          emoji: "🏠", path: "/dashboard" },
  { label: "ventes",           emoji: "📊", path: "/ventes" },
  { label: "reparations",      emoji: "🔧", path: "/reparations" },
  { label: "decodage",         emoji: "🔓", path: "/decodage" },
  { label: "entretienLogiciel",emoji: "🛠️", path: "/entretien-logiciel" },
  { label: "finances",         emoji: "💰", path: "/finances" },
  { label: "depenses",         emoji: "📉", path: "/depenses" },
  { label: "abonnement",       emoji: "💎", path: "/abonnements" },
];

function DashboardPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tab, setTab] = useState(0);
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [boutique, setBoutique] = useState({ nomBoutique: "TechFix Boutique", logo: "" });
  const [promo, setPromo] = useState("");
  const [showPromo, setShowPromo] = useState(true);

  useEffect(() => {
    api.get("/boutique-settings").then(res => setBoutique(res.data)).catch(() => {});
    api.get("/admin-settings/promotion").then(res => setPromo(res.data?.messagePromotion || "")).catch(() => {});
  }, []);

  useEffect(() => {
    if (promo) {
      setShowPromo(true);
      const timer = setTimeout(() => setShowPromo(false), 20 * 60 * 60 * 1000);
      return () => clearTimeout(timer);
    }
  }, [promo]);

  const handleBottomNav = (newValue) => {
    setTab(newValue);
    const paths = ["/dashboard","/ventes","/finances","/abonnements","/parametres"];
    navigate(paths[newValue] || "/dashboard");
  };

  const handleLogout = () => {
    if (window.confirm(t("logoutConfirm"))) {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  return (
    <Box sx={{ bgcolor: T.bg, minHeight: "100vh" }}>

      {/* ─── HEADER ─────────────────────────────── */}
      <AppBar position="sticky" elevation={0} sx={{ bgcolor: T.sidebar, borderBottom: `1px solid ${T.border}`, height: 70 }}>
        <Toolbar sx={{ justifyContent: "space-between", height: 70 }}>
          <IconButton edge="start" onClick={() => setDrawerOpen(true)} sx={{ color: T.muted, "&:hover": { color: T.text } }}>
            <MenuIcon />
          </IconButton>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            {boutique.logo && (
              <img src={boutique.logo} alt="Logo" style={{ height: 38, borderRadius: 8 }} />
            )}
            <Box>
              <Typography sx={{ fontFamily: "'Fraunces', serif", fontWeight: 900, fontSize: 18, color: T.text, lineHeight: 1 }}>
                {boutique.nomBoutique}
              </Typography>
              <Typography sx={{ fontSize: 11, color: T.muted }}>{t("welcome")}</Typography>
            </Box>
          </Box>

          <Box sx={{
            fontSize: 11, px: 1.5, py: 0.5, borderRadius: 5,
            background: T.accent + "20", border: `1px solid ${T.accent}40`,
            color: T.accent, fontWeight: 600,
          }}>
            LIVE
          </Box>
        </Toolbar>
      </AppBar>

      {/* ─── PROMO BANNER ───────────────────────── */}
      {promo && showPromo && (
        <Box sx={{
          width: "100%", bgcolor: T.accent, color: "#fff",
          py: 1, px: 3, display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <Typography sx={{ fontWeight: 700, fontSize: 14 }}>📢 {promo}</Typography>
          <IconButton size="small" onClick={() => setShowPromo(false)} sx={{ color: "#fff" }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      )}

      {/* ─── DRAWER ─────────────────────────────── */}
      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 280, bgcolor: T.sidebar, color: T.text, height: "100%", pt: 1 }}>

          {/* Header du drawer */}
          <Box sx={{ px: 3, py: 2.5, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${T.border}` }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Box sx={{ width: 34, height: 34, borderRadius: 2, background: T.accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>📱</Box>
              <Typography sx={{ fontFamily: "'Fraunces', serif", fontWeight: 900, fontSize: 16, color: T.text }}>TechFix</Typography>
            </Box>
            <IconButton size="small" onClick={() => setDrawerOpen(false)} sx={{ color: T.muted }}>
              <CloseIcon />
            </IconButton>
          </Box>

          <List sx={{ px: 1, py: 1 }}>
            {NAV_ITEMS.map(item => (
              <ListItemButton
                key={item.path}
                onClick={() => { navigate(item.path); setDrawerOpen(false); }}
                sx={{
                  borderRadius: 2, mb: 0.5, color: T.muted,
                  "&:hover": { bgcolor: T.accent + "15", color: T.text },
                }}
              >
                <ListItemText
                  primary={`${item.emoji} ${t(item.label)}`}
                  primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }}
                />
              </ListItemButton>
            ))}

            <Divider sx={{ my: 1.5, borderColor: T.border }} />

            {/* Langue */}
            <Box sx={{ px: 2, py: 1 }}>
              <Typography sx={{ fontSize: 11, color: T.muted, mb: 1, fontWeight: 700, letterSpacing: "0.08em" }}>🌐 LANGUE</Typography>
              <Select
                value={i18n.language}
                onChange={(e) => i18n.changeLanguage(e.target.value)}
                fullWidth size="small"
                sx={{ color: T.text, "& fieldset": { borderColor: T.border }, fontSize: 13 }}
              >
                <MenuItem value="fr">🇫🇷 Français</MenuItem>
                <MenuItem value="en">🇬🇧 English</MenuItem>
                <MenuItem value="ar">🇸🇦 العربية</MenuItem>
              </Select>
            </Box>

            <Divider sx={{ my: 1.5, borderColor: T.border }} />

            <ListItemButton onClick={handleLogout} sx={{ borderRadius: 2, color: "#b83838", "&:hover": { bgcolor: "#b8383815" } }}>
              <ListItemText primary="🚪 Déconnexion" primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }} />
            </ListItemButton>
          </List>
        </Box>
      </Drawer>

      {/* ─── CONTENU ────────────────────────────── */}
      <Box sx={{ p: 3, pb: 12 }} className="tf-fade-up">

        {/* Marques */}
        <Typography sx={{ fontFamily: "'Fraunces', serif", fontWeight: 900, fontSize: 20, color: T.text, mb: 2 }}>
          {t("marquesDisponibles")}
        </Typography>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.2, mb: 5 }}>
          {marques.map((marque, i) => (
            <Button
              key={marque}
              variant="contained"
              onClick={() => navigate(`/gestion/${marque.toLowerCase()}`)}
              sx={{
                bgcolor: T.card, color: T.text, border: `1px solid ${T.border}`,
                textTransform: "none", fontWeight: 500, fontSize: 13,
                "&:hover": {
                  bgcolor: marqueColors[i % marqueColors.length] + "20",
                  borderColor: marqueColors[i % marqueColors.length] + "60",
                  color: marqueColors[i % marqueColors.length],
                  transform: "translateY(-1px)",
                  boxShadow: `0 4px 12px ${marqueColors[i % marqueColors.length]}30`,
                },
                transition: "all 0.15s",
              }}
            >
              {marque}
            </Button>
          ))}
        </Box>

        {/* Services Principaux */}
        <Typography sx={{ fontFamily: "'Fraunces', serif", fontWeight: 900, fontSize: 20, color: T.text, mb: 2 }}>
          Services principaux
        </Typography>

        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 2 }}>
          {[
            { label: t("reparations"),      emoji: "🔧", path: "/reparations",        color: T.accent  },
            { label: t("decodage"),         emoji: "🔓", path: "/decodage",           color: T.blue    },
            { label: t("entretienLogiciel"),emoji: "🛠️", path: "/entretien-logiciel", color: T.green   },
            { label: t("finances"),         emoji: "💰", path: "/finances",           color: "#d4921a" },
            { label: t("depenses"),         emoji: "📉", path: "/depenses",            color: T.red     },
            { label: t("ventes"),           emoji: "📊", path: "/ventes",             color: "#b83838" },
            { label: t("abonnement"),       emoji: "💎", path: "/abonnements",        color: "#7848c8" },
          ].map(service => (
            <Button
              key={service.path}
              variant="contained"
              onClick={() => navigate(service.path)}
              sx={{
                p: 2.5, display: "flex", flexDirection: "column", gap: 1,
                bgcolor: T.card, border: `1px solid ${T.border}`,
                color: T.text, textTransform: "none", fontSize: 13, fontWeight: 600,
                "&:hover": {
                  bgcolor: service.color + "15",
                  borderColor: service.color + "50",
                  transform: "translateY(-2px)",
                  boxShadow: `0 6px 20px ${service.color}25`,
                },
                transition: "all 0.2s",
              }}
            >
              <span style={{ fontSize: 26 }}>{service.emoji}</span>
              {service.label}
            </Button>
          ))}
        </Box>
      </Box>

      {/* ─── BOTTOM NAV ─────────────────────────── */}
      <BottomNavigation
        value={tab} onChange={(_, v) => handleBottomNav(v)} showLabels
        sx={{
          position: "fixed", bottom: 0, width: "100%", height: 65,
          bgcolor: T.sidebar, borderTop: `1px solid ${T.border}`,
          "& .MuiBottomNavigationAction-root": { color: T.muted, minWidth: 0 },
          "& .Mui-selected": { color: `${T.accent} !important` },
        }}
      >
        <BottomNavigationAction label={t("accueil")}     icon={<HomeIcon />} />
        <BottomNavigationAction label={t("ventes")}      icon={<ShoppingCartIcon />} />
        <BottomNavigationAction label={t("finances")}    icon={<AccountBalanceIcon />} />
        <BottomNavigationAction label={t("abonnement")}  icon={<SubscriptionsIcon />} />
        <BottomNavigationAction label={t("parametres")}  icon={<SettingsIcon />} />
      </BottomNavigation>
    </Box>
  );
}

export default DashboardPage;
