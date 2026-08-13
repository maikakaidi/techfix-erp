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
  accent: "#e65100", text: "#ddd0b8", muted: "#486070",
};

function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [telephone, setTelephone] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!telephone || !motDePasse) return alert(t("champsObligatoires") + " ❌");
    setLoading(true);
    try {
      const cleanTelephone = `+${telephone.replace(/\s+/g, "").replace(/-/g, "")}`;
      const res = await api.post("/auth/login", { telephone: cleanTelephone, motDePasse });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      if (res.data.user.role === "admin") navigate("/admin");
      else navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || t("erreurConnexion") + " ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{
      display: "flex", justifyContent: "center", alignItems: "center",
      minHeight: "100vh",
      background: `radial-gradient(ellipse at 20% 50%, ${T.accent}10 0%, ${T.bg} 60%)`,
    }}>
      {/* Decorative circles */}
      <Box sx={{ position: "fixed", top: -100, right: -100, width: 400, height: 400, borderRadius: "50%", background: T.accent, opacity: 0.04, pointerEvents: "none" }} />
      <Box sx={{ position: "fixed", bottom: -80, left: -80, width: 300, height: 300, borderRadius: "50%", background: T.accent, opacity: 0.04, pointerEvents: "none" }} />

      <Paper sx={{
        p: 5, width: 420, borderRadius: 4,
        background: T.paper, border: `1px solid ${T.border}`,
        boxShadow: `0 20px 60px rgba(0,0,0,0.5)`,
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
          <Typography sx={{ color: T.muted, fontSize: 13, mt: 0.5 }}>
            {t("connexion")}
          </Typography>
        </Box>

        <LanguageSwitcher />

        {error && (
          <Box sx={{ p: 1.5, borderRadius: 2, background: "#b8383820", border: "1px solid #b8383840", mb: 2 }}>
            <Typography sx={{ color: "#b83838", fontSize: 13 }}>{error}</Typography>
          </Box>
        )}

        {/* Tel */}
        <Typography sx={{ fontSize: 12, color: T.muted, mb: 1, fontWeight: 600 }}>{t("telephone")}</Typography>
        <PhoneInput
          country={"ne"} value={telephone} onChange={setTelephone}
          inputStyle={{ width: "100%", marginBottom: "16px" }}
          enableSearch placeholder={t("telephone")}
        />

        {/* Password */}
        <Typography sx={{ fontSize: 12, color: T.muted, mb: 1, fontWeight: 600 }}>{t("motDePasse")}</Typography>
        <TextField
          type={showPassword ? "text" : "password"}
          fullWidth sx={{ mb: 3 }}
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          InputProps={{
            sx: { background: "#0a1828", color: T.text, "& fieldset": { borderColor: T.border } },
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
          variant="contained" fullWidth disabled={loading}
          onClick={handleLogin}
          sx={{
            py: 1.5, mb: 2, fontWeight: 700, fontSize: 14,
            background: `linear-gradient(135deg, ${T.accent}, #c04400)`,
            boxShadow: `0 4px 16px ${T.accent}50`,
            "&:hover": { background: `linear-gradient(135deg, #ff6d1f, ${T.accent})` },
          }}
        >
          {loading ? "Connexion..." : t("seConnecter")}
        </Button>

        <Typography sx={{ textAlign: "center", color: T.muted, fontSize: 13 }}>
          {t("pasEncoreInscrit")}{" "}
          <Link href="/register" underline="hover" sx={{ color: T.accent, fontWeight: 600 }}>
            {t("sinscrire")}
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
}

export default LoginPage;
