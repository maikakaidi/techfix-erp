import React, { useState, useEffect } from "react";
import {
  Box, Typography, TextField, Button, Paper, Avatar, IconButton, Alert
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import SaveIcon from "@mui/icons-material/Save";
import LockIcon from "@mui/icons-material/Lock";
import { useNavigate } from "react-router-dom";
import api from "../axiosConfig";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../components/LanguageSwitcher";
import "../styles/techfix.css";

const T = {
  bg:"#06101a", paper:"#0c1c2c", border:"#1a3050",
  accent:"#e65100", red:"#b83838", green:"#1d9468", text:"#ddd0b8", muted:"#486070",
};

const inputSx = {
  "& .MuiOutlinedInput-root": {
    background:"#0a1828", color:T.text,
    "& fieldset":{ borderColor:T.border },
    "&:hover fieldset":{ borderColor:T.accent+"60" },
    "&.Mui-focused fieldset":{ borderColor:T.accent },
  },
  "& .MuiInputLabel-root":{ color:T.muted },
  "& input":{ color:T.text },
};

function ParametresPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [settings, setSettings] = useState({ nomBoutique:"TechFix Boutique", logo:"" });
  const [previewLogo, setPreviewLogo] = useState(null);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState({ type:"", text:"" });

  useEffect(() => {
    api.get("/boutique-settings").then(res => {
      setSettings(res.data);
      if (res.data.logo) setPreviewLogo(res.data.logo);
    }).catch(() => {});
  }, []);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => { setPreviewLogo(ev.target.result); setSettings(p => ({ ...p, logo:ev.target.result })); };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveInfo = async () => {
    try {
      await api.put("/boutique-settings", { nomBoutique:settings.nomBoutique, logo:settings.logo });
      setMessage({ type:"success", text:t("Informations sauvegardées") });
    } catch { setMessage({ type:"error", text:t("Erreur lors de la sauvegarde") }); }
  };

  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword) return setMessage({ type:"error", text:t("Veuillez remplir les deux champs") });
    try {
      await api.put("/boutique-settings/password", { oldPassword, newPassword });
      setMessage({ type:"success", text:t("Mot de passe changé avec succès") });
      setOldPassword(""); setNewPassword("");
    } catch (err) { setMessage({ type:"error", text:err.response?.data?.error || t("Erreur lors du changement") }); }
  };

  return (
    <Box sx={{ p:3, bgcolor:T.bg, minHeight:"100vh" }} className="tf-fade-up">
      <LanguageSwitcher />
      <Box sx={{ display:"flex", alignItems:"center", gap:2, mb:4 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/dashboard")}
          sx={{ color:T.muted, border:`1px solid ${T.border}`, "&:hover":{ borderColor:T.accent, color:T.accent } }}>
          {t("retour")}
        </Button>
        <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:900, fontSize:26, color:T.text }}>
          ⚙️ {t("parametres")}
        </Typography>
      </Box>

      {message.text && (
        <Alert severity={message.type} sx={{ mb:3, bgcolor: message.type==="success" ? T.green+"20" : T.red+"20", color:T.text, border:`1px solid ${message.type==="success" ? T.green+"40" : T.red+"40"}` }}>
          {message.text}
        </Alert>
      )}

      <Box sx={{ display:"flex", gap:3, flexWrap:"wrap" }}>
        {/* Logo & Nom */}
        <Paper sx={{ flex:1, minWidth:280, p:4, bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3, textAlign:"center" }}>
          <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:700, fontSize:16, color:T.text, mb:3 }}>
            🏪 Identité de la boutique
          </Typography>

          <Box sx={{ position:"relative", width:150, mx:"auto", mb:2 }}>
            <Avatar src={previewLogo}
              sx={{ width:150, height:150, border:`3px solid ${T.accent}`, bgcolor:T.card, fontSize:48 }}>
              {!previewLogo && "📱"}
            </Avatar>
            <IconButton component="label" size="small"
              sx={{ position:"absolute", bottom:4, right:4, bgcolor:T.accent, "&:hover":{ bgcolor:"#c04400" }, color:"#fff" }}>
              <PhotoCameraIcon fontSize="small" />
              <input type="file" hidden accept="image/*" onChange={handleLogoChange} />
            </IconButton>
          </Box>

          <Typography sx={{ fontSize:12, color:T.muted, mb:3 }}>{t("Changer le logo")}</Typography>

          <TextField fullWidth label={t("Nom de la Boutique")} value={settings.nomBoutique}
            onChange={(e) => setSettings({ ...settings, nomBoutique:e.target.value })}
            sx={{ ...inputSx, mb:2 }} />

          <Button fullWidth variant="contained" startIcon={<SaveIcon />} onClick={handleSaveInfo}
            sx={{ py:1.5, bgcolor:T.accent, fontWeight:700, "&:hover":{ bgcolor:"#c04400" } }}>
            {t("Sauvegarder Nom & Logo")}
          </Button>
        </Paper>

        {/* Mot de passe */}
        <Paper sx={{ flex:1, minWidth:280, p:4, bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3 }}>
          <Box sx={{ display:"flex", alignItems:"center", gap:1.5, mb:3 }}>
            <Box sx={{ width:36, height:36, borderRadius:2, bgcolor:T.red+"20", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <LockIcon sx={{ color:T.red, fontSize:18 }} />
            </Box>
            <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:700, fontSize:16, color:T.text }}>
              {t("Changer le mot de passe")}
            </Typography>
          </Box>

          <TextField fullWidth type="password" label={t("Ancien mot de passe")} value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)} sx={{ ...inputSx, mb:2 }} />
          <TextField fullWidth type="password" label={t("Nouveau mot de passe")} value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)} sx={{ ...inputSx, mb:3 }} />

          <Button fullWidth variant="contained" onClick={handleChangePassword}
            sx={{ py:1.5, bgcolor:T.red, fontWeight:700, "&:hover":{ bgcolor:"#900e0e" } }}>
            {t("Changer le mot de passe")}
          </Button>
        </Paper>
      </Box>
    </Box>
  );
}

export default ParametresPage;
