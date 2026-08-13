import React, { useState } from "react";
import {
  Box, TextField, Button, Typography, Paper,
  IconButton, InputAdornment, Link
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import api from "../api";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../components/LanguageSwitcher";
import "../styles/techfix.css";

const T = {
  bg: "#06101a", paper: "#0c1c2c", border: "#1a3050",
  accent: "#e65100", blue: "#2878c8", text: "#ddd0b8", muted: "#486070",
};

function RegisterPage() {
  const { t } = useTranslation();
  const [atelier, setAtelier] = useState("");
  const [telephone, setTelephone] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async () => {
    if (!atelier || !telephone || !motDePasse) return alert(t("champsObligatoires") + " ❌");
    if (motDePasse.length < 6) return alert(t("motDePasseCourt") + " ❌");
    setLoading(true);
    try {
      const cleanTelephone = `+${telephone.replace(/\s+/g, "").replace(/-/g, "")}`;
      await api.post("/auth/register", { nom: atelier, telephone: cleanTelephone, motDePasse });
      alert(t("inscriptionReussie") + " ✅");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.error || t("erreurInscription") + " ❌");
    } finally {
      setLoading(false);
    }
  };

  const inputSx = {
    "& .MuiOutlinedInput-root": {
      background: "#0a1828", color: T.text,
      "& fieldset": { borderColor: T.border },
      "&:hover fieldset": { borderColor: T.accent + "60" },
      "&.Mui-focused fieldset": { borderColor: T.accent },
    },
    "& .MuiInputLabel-root": { color: T.muted },
    mb: 2,
  };

  return (
    <Box sx={{
      display: "flex", justifyContent: "center", alignItems: "center",
      minHeight: "100vh",
      background: `radial-gradient(ellipse at 80% 20%, ${T.blue}10 0%, ${T.bg} 60%)`,
    }}>
      <Paper sx={{
        p: 5, width: 420, borderRadius: 4,
        background: T.paper, border: `1px solid ${T.border}`,
        boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
      }}>
        {/* Logo */}
        <Box sx={{ textAlign: "center", mb: 4 }}>
          <Box sx={{
            width: 64, height: 64, borderRadius: 3, mx: "auto", mb: 2,
            background: `linear-gradient(135deg, ${T.accent}, #a03800)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 28, boxShadow: `0 8px 24px ${T.accent}40`,
          }}>📱</Box>
          <Typography variant="h4" sx={{ color: T.accent, fontFamily: "'Fraunces', serif", fontWeight: 900 }}>
            TechFix
          </Typography>
          <Typography sx={{ color: T.muted, fontSize: 13, mt: 0.5 }}>{t("inscription")}</Typography>
        </Box>

        <LanguageSwitcher />

        {error && (
          <Box sx={{ p: 1.5, borderRadius: 2, background: "#b8383820", border: "1px solid #b8383840", mb: 2 }}>
            <Typography sx={{ color: "#b83838", fontSize: 13 }}>{error}</Typography>
          </Box>
        )}

        <Typography sx={{ fontSize: 12, color: T.muted, mb: 1, fontWeight: 600 }}>{t("nomAtelier")}</Typography>
        <TextField fullWidth sx={inputSx} value={atelier} onChange={(e) => setAtelier(e.target.value)} />

        <Typography sx={{ fontSize: 12, color: T.muted, mb: 1, fontWeight: 600 }}>{t("telephone")}</Typography>
        <PhoneInput
          country={"ne"} value={telephone} onChange={setTelephone}
          inputStyle={{ width: "100%", marginBottom: "16px" }}
          enableSearch placeholder={t("telephone")}
        />

        <Typography sx={{ fontSize: 12, color: T.muted, mb: 1, fontWeight: 600 }}>{t("motDePasse")}</Typography>
        <TextField
          type={showPassword ? "text" : "password"}
          fullWidth sx={{ ...inputSx, mb: 3 }}
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowPassword(!showPassword)} sx={{ color: T.muted }}>
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        <Button
          variant="contained" fullWidth disabled={loading} onClick={handleRegister}
          sx={{
            py: 1.5, mb: 2, fontWeight: 700, fontSize: 14,
            background: `linear-gradient(135deg, ${T.accent}, #c04400)`,
            boxShadow: `0 4px 16px ${T.accent}50`,
            "&:hover": { background: `linear-gradient(135deg, #ff6d1f, ${T.accent})` },
          }}
        >
          {loading ? "Inscription..." : t("sinscrire")}
        </Button>

        <Typography sx={{ textAlign: "center", color: T.muted, fontSize: 13 }}>
          {t("dejaInscrit")}{" "}
          <Link href="/login" underline="hover" sx={{ color: T.accent, fontWeight: 600 }}>
            {t("seConnecter")}
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
}

export default RegisterPage;
