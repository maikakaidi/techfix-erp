import React, { useState, useEffect, useCallback } from "react";
import {
  Box, Typography, TextField, Button, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, MenuItem, Select, FormControl, InputLabel, IconButton
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import DeleteIcon from "@mui/icons-material/Delete";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import jsPDF from "jspdf";
import { useNavigate } from "react-router-dom";
import api from "../axiosConfig";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../components/LanguageSwitcher";
import "../styles/techfix.css";

const T = {
  bg:"#06101a", paper:"#0c1c2c", border:"#1a3050",
  accent:"#e65100", red:"#b83838", text:"#ddd0b8", muted:"#486070",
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

function VentesPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [ventes, setVentes] = useState([]);
  const [search, setSearch] = useState("");
  const [periode, setPeriode] = useState("all");

  const loadVentes = useCallback(async () => {
    try {
      let url = `/ventes?periode=${periode}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      const res = await api.get(url); setVentes(res.data);
    } catch (err) { console.error(err); }
  }, [periode, search]);

  useEffect(() => { loadVentes(); }, [loadVentes]);

  const handleDeleteVente = async (id) => {
    if (!window.confirm(t("Supprimer cette vente ?"))) return;
    try { await api.delete(`/ventes/${id}`); loadVentes(); } catch { alert(t("Erreur lors de la suppression")); }
  };

  const exportVenteToPDF = (vente) => {
    const doc = new jsPDF();
    doc.setFontSize(18); doc.text(t("Facture de Vente - TechFix"), 105, 20, { align:"center" });
    doc.setFontSize(12);
    doc.text(`${t("Produit")}: ${vente.nom}`, 20, 50);
    doc.text(`${t("Marque")}: ${vente.marque}`, 20, 60);
    doc.text(`${t("Quantité")}: ${vente.quantite}`, 20, 70);
    doc.text(`${t("Prix")}: ${vente.prixTotal} ${vente.devise}`, 20, 80);
    doc.text(`${t("Date")}: ${new Date(vente.date).toLocaleDateString()}`, 20, 90);
    doc.text(t("Merci pour votre achat"), 105, 120, { align:"center" });
    doc.save(`Vente_${vente.nom}.pdf`);
  };

  const exportAllToPDF = () => {
    if (ventes.length === 0) return alert(t("Aucune vente"));
    const doc = new jsPDF();
    doc.setFontSize(18); doc.text(t("Rapport des Ventes - TechFix"), 105, 20, { align:"center" });
    let y = 40;
    ventes.forEach((v, i) => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.text(`${i+1}. ${v.nom} - ${v.marque} - ${v.prixTotal} ${v.devise}`, 15, y); y += 10;
    });
    doc.save("Rapport_Ventes.pdf");
  };

  const totalVentes = ventes.reduce((s, v) => s + (v.prixTotal || 0), 0);

  return (
    <Box sx={{ p:3, bgcolor:T.bg, minHeight:"100vh" }} className="tf-fade-up">
      <LanguageSwitcher />

      {/* Header */}
      <Box sx={{ display:"flex", alignItems:"center", justifyContent:"space-between", mb:3 }}>
        <Box sx={{ display:"flex", alignItems:"center", gap:2 }}>
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/dashboard")}
            sx={{ color:T.muted, border:`1px solid ${T.border}`, "&:hover":{ borderColor:T.accent, color:T.accent } }}>
            {t("retour")}
          </Button>
          <Box>
            <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:900, fontSize:24, color:T.text }}>📊 {t("ventes")}</Typography>
            <Typography sx={{ fontSize:12, color:T.muted }}>{ventes.length} vente(s)</Typography>
          </Box>
        </Box>
        <Button variant="contained" startIcon={<PictureAsPdfIcon />} onClick={exportAllToPDF}
          sx={{ bgcolor:T.red, fontWeight:700, "&:hover":{ bgcolor:"#900e0e" } }}>
          {t("Exporter en PDF")}
        </Button>
      </Box>

      {/* Stat card */}
      <Box sx={{
        p:3, mb:3, borderRadius:3, border:`1px solid ${T.border}`,
        background:`linear-gradient(135deg, ${T.accent}18, ${T.paper})`,
        display:"flex", alignItems:"center", justifyContent:"space-between",
      }}>
        <Box>
          <Typography sx={{ fontSize:12, color:T.muted, fontWeight:700, letterSpacing:"0.08em" }}>TOTAL DES VENTES</Typography>
          <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:900, fontSize:32, color:T.accent, mt:0.5 }}>
            {totalVentes.toLocaleString()} FCFA
          </Typography>
        </Box>
        <Box sx={{ fontSize:40 }}>📊</Box>
      </Box>

      {/* Filtres */}
      <Box sx={{ display:"flex", gap:2, mb:3, flexWrap:"wrap" }}>
        <TextField placeholder={t("Rechercher produit ou marque")} value={search}
          onChange={(e) => setSearch(e.target.value)} sx={{ ...inputSx, minWidth:280 }}
          InputProps={{ startAdornment: <SearchIcon sx={{ color:T.muted, mr:1 }} /> }} />
        <FormControl sx={{ minWidth:180 }}>
          <InputLabel sx={{ color:T.muted }}>{t("Période")}</InputLabel>
          <Select value={periode} label={t("Période")} onChange={(e) => setPeriode(e.target.value)}
            sx={{ color:T.text, background:"#0a1828", "& fieldset":{ borderColor:T.border }, "& .MuiSvgIcon-root":{ color:T.muted } }}>
            <MenuItem value="all">{t("Toutes")}</MenuItem>
            <MenuItem value="day">{t("Aujourd'hui")}</MenuItem>
            <MenuItem value="month">{t("Ce mois")}</MenuItem>
            <MenuItem value="year">{t("Cette année")}</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Tableau */}
      <TableContainer component={Paper} sx={{ bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor:T.accent+"20" }}>
              {[t("Date"),t("Produit"),t("Marque"),t("Qté"),t("Prix"),t("Actions")].map(h => (
                <TableCell key={h} sx={{ color:T.text, fontWeight:700, borderBottom:`1px solid ${T.border}`, fontSize:12 }}>{h.toUpperCase()}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {ventes.length > 0 ? ventes.map((vente) => (
              <TableRow key={vente._id} sx={{ "&:hover":{ bgcolor:T.border+"30" } }}>
                <TableCell sx={{ color:T.muted, fontSize:12 }}>{new Date(vente.date).toLocaleDateString()}</TableCell>
                <TableCell sx={{ color:T.text, fontWeight:500 }}>{vente.nom}</TableCell>
                <TableCell sx={{ color:T.muted }}>{vente.marque}</TableCell>
                <TableCell sx={{ color:T.muted }}>{vente.quantite}</TableCell>
                <TableCell sx={{ color:T.text, fontWeight:600 }}>{vente.prixTotal} {vente.devise}</TableCell>
                <TableCell>
                  <Box sx={{ display:"flex", gap:0.5 }}>
                    <IconButton size="small" onClick={() => handleDeleteVente(vente._id)} sx={{ color:T.red, "&:hover":{ bgcolor:T.red+"15" } }}><DeleteIcon fontSize="small" /></IconButton>
                    <IconButton size="small" onClick={() => exportVenteToPDF(vente)} sx={{ color:T.muted, "&:hover":{ bgcolor:T.border } }}><PictureAsPdfIcon fontSize="small" /></IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow><TableCell colSpan={6} sx={{ textAlign:"center", color:T.muted, py:5 }}>{t("Aucune vente trouvée")}</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

export default VentesPage;
