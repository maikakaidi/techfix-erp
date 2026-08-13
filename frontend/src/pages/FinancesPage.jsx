import React, { useState, useEffect, useCallback } from "react";
import {
  Box, Typography, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Button, FormControl, InputLabel, Select, MenuItem,
  TextField, Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Chip, Tabs, Tab
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import jsPDF from "jspdf";
import api from "../axiosConfig";
import { useNavigate } from "react-router-dom";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from "chart.js";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../components/LanguageSwitcher";
import "../styles/techfix.css";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const T = {
  bg:"#06101a", paper:"#0c1c2c", card:"#0f1e30", border:"#1a3050",
  accent:"#e65100", green:"#1d9468", red:"#b83838", text:"#ddd0b8", muted:"#486070",
};

const SOURCES = ["Vente", "Réparation", "Décodage", "Entretien Logiciel", "Autre"];

function FinancesPage({ initialType = "all" }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [transactions, setTransactions] = useState([]);
  const [periode, setPeriode] = useState("all");
  const [typeFilter, setTypeFilter] = useState(initialType);
  const [totals, setTotals] = useState({ totalRevenus: 0, totalDepenses: 0, solde: 0 });

  // Formulaire
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    type: "depense",
    source: "Autre",
    montant: "",
    description: "",
    date: new Date().toISOString().slice(0, 10),
  });

  const loadFinances = useCallback(async () => {
    try {
      const res = await api.get(`/finances?periode=${periode}&type=${typeFilter}`);
      setTransactions(res.data.transactions || []);
      setTotals({
        totalRevenus: res.data.totalRevenus || 0,
        totalDepenses: res.data.totalDepenses || 0,
        solde: res.data.solde || 0,
      });
    } catch (err) { console.error(err); }
  }, [periode, typeFilter]);

  useEffect(() => { loadFinances(); }, [loadFinances]);

  const handleAdd = async () => {
    try {
      await api.post("/finances", {
        type: form.type,
        source: form.source,
        montant: Number(form.montant),
        description: form.description.trim(),
        date: form.date ? new Date(form.date) : new Date(),
      });
      setOpen(false);
      setForm({ type: "depense", source: "Autre", montant: "", description: "", date: new Date().toISOString().slice(0, 10) });
      loadFinances();
    } catch (err) {
      alert(err.response?.data?.error || "Erreur lors de l'ajout");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t("supprimerTransaction"))) return;
    try {
      await api.delete(`/finances/${id}`);
      loadFinances();
    } catch (err) {
      alert(err.response?.data?.error || "Erreur lors de la suppression");
    }
  };

  const exportAllToPDF = () => {
    if (transactions.length === 0) return alert(t("aucuneTransactionExporter"));
    const doc = new jsPDF();
    doc.setFontSize(18); doc.text(t("Rapport Financier - TechFix"), 105, 20, { align:"center" });
    let y = 40;
    transactions.forEach((tr) => {
      doc.setFontSize(12);
      doc.text(`${new Date(tr.date).toLocaleDateString()} - ${tr.source} (${tr.type})`, 20, y);
      doc.text(tr.description || "", 20, y+10);
      doc.text(`${tr.montant} ${tr.devise}`, 150, y+5);
      y += 25;
      if (y > 270) { doc.addPage(); y = 20; }
    });
    doc.save(`Rapport_Financier_${new Date().toISOString().slice(0,10)}.pdf`);
  };

  const chartData = {
    labels: ["Revenus", "Dépenses"],
    datasets: [{
      label: t("Montant (FCFA)"),
      data: [totals.totalRevenus, totals.totalDepenses],
      backgroundColor: [T.green + "cc", T.red + "cc"],
      borderColor: [T.green, T.red],
      borderWidth: 2,
      borderRadius: 6,
    }],
  };

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: T.muted, font: { family:"'DM Sans', sans-serif" } } },
      tooltip: { backgroundColor:"#0c1c2c", borderColor: T.border, borderWidth:1, titleColor:T.text, bodyColor:T.muted },
    },
    scales: {
      x: { ticks: { color:T.muted }, grid: { color: T.border+"40" } },
      y: { ticks: { color:T.muted }, grid: { color: T.border+"40" } },
    },
  };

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
            <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:900, fontSize:24, color:T.text }}>💰 {t("finances")}</Typography>
            <Typography sx={{ fontSize:12, color:T.muted }}>{transactions.length} transaction(s)</Typography>
          </Box>
        </Box>
        <Box sx={{ display:"flex", gap:1 }}>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}
            sx={{ bgcolor:T.accent, fontWeight:700, "&:hover":{ bgcolor:"#c04400" } }}>
            {t("nouvelleTransaction")}
          </Button>
          <Button variant="contained" startIcon={<PictureAsPdfIcon />} onClick={exportAllToPDF}
            sx={{ bgcolor:"#b83838", fontWeight:700, "&:hover":{ bgcolor:"#900e0e" } }}>
            {t("exporterPDF")}
          </Button>
        </Box>
      </Box>

      {/* Totaux */}
      <Box sx={{ display:"grid", gridTemplateColumns:{ xs:"1fr", sm:"repeat(3, 1fr)" }, gap:2, mb:3 }}>
        <Box sx={{ p:3, borderRadius:3, border:`1px solid ${T.border}`, background:`linear-gradient(135deg, ${T.green}18, ${T.paper})` }}>
          <Typography sx={{ fontSize:12, color:T.muted, fontWeight:700, letterSpacing:"0.08em" }}>{t("totalRevenus").toUpperCase()}</Typography>
          <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:900, fontSize:30, color:T.green, mt:0.5 }}>
            {totals.totalRevenus.toLocaleString()} FCFA
          </Typography>
        </Box>
        <Box sx={{ p:3, borderRadius:3, border:`1px solid ${T.border}`, background:`linear-gradient(135deg, ${T.red}18, ${T.paper})` }}>
          <Typography sx={{ fontSize:12, color:T.muted, fontWeight:700, letterSpacing:"0.08em" }}>{t("totalDepenses").toUpperCase()}</Typography>
          <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:900, fontSize:30, color:T.red, mt:0.5 }}>
            {totals.totalDepenses.toLocaleString()} FCFA
          </Typography>
        </Box>
        <Box sx={{ p:3, borderRadius:3, border:`1px solid ${T.border}`, background:`linear-gradient(135deg, ${T.accent}18, ${T.paper})` }}>
          <Typography sx={{ fontSize:12, color:T.muted, fontWeight:700, letterSpacing:"0.08em" }}>{t("solde").toUpperCase()}</Typography>
          <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:900, fontSize:30, color: totals.solde >= 0 ? T.accent : T.red, mt:0.5 }}>
            {totals.solde.toLocaleString()} FCFA
          </Typography>
        </Box>
      </Box>

      {/* Graphique */}
      <Paper sx={{ p:3, mb:3, bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3 }}>
        <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:700, fontSize:16, color:T.text, mb:2 }}>
          {t("revenusVsDepenses")}
        </Typography>
        <Box sx={{ height:240 }}>
          <Bar data={chartData} options={chartOptions} />
        </Box>
      </Paper>

      {/* Filtres */}
      <Box sx={{ display:"flex", gap:2, mb:3, flexWrap:"wrap", alignItems:"center" }}>
        <Tabs value={typeFilter} onChange={(_, v) => setTypeFilter(v)} sx={{
          "& .MuiTab-root": { color:T.muted, fontWeight:700 },
          "& .Mui-selected": { color:T.accent },
          "& .MuiTabs-indicator": { bgcolor:T.accent },
        }}>
          <Tab label={t("tous")} value="all" />
          <Tab label={t("revenus")} value="revenu" />
          <Tab label={t("depenses")} value="depense" />
        </Tabs>
        <FormControl sx={{ minWidth:200 }}>
          <InputLabel sx={{ color:T.muted }}>{t("periode")}</InputLabel>
          <Select value={periode} label={t("periode")} onChange={(e) => setPeriode(e.target.value)}
            sx={{ color:T.text, background:"#0a1828", "& fieldset":{ borderColor:T.border }, "& .MuiSvgIcon-root":{ color:T.muted } }}>
            <MenuItem value="all">{t("toutes")}</MenuItem>
            <MenuItem value="day">{t("aujourdhui")}</MenuItem>
            <MenuItem value="month">{t("ceMois")}</MenuItem>
            <MenuItem value="year">{t("cetteAnnee")}</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Tableau */}
      <TableContainer component={Paper} sx={{ bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor:T.accent+"20" }}>
              {[t("date"),t("type"),t("source"),t("description"),t("montant"),""].map(h => (
                <TableCell key={h} sx={{ color:T.text, fontWeight:700, borderBottom:`1px solid ${T.border}`, fontSize:12 }}>{h.toUpperCase()}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {transactions.length > 0 ? transactions.map((tr, i) => (
              <TableRow key={i} sx={{ "&:hover":{ bgcolor:T.border+"30" } }}>
                <TableCell sx={{ color:T.muted, fontSize:12 }}>{new Date(tr.date).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={tr.type === "depense" ? t("depense") : t("revenu")}
                    sx={{ fontSize:11, fontWeight:700, color:"#fff",
                      bgcolor: tr.type === "depense" ? T.red : T.green }}
                  />
                </TableCell>
                <TableCell sx={{ color:T.accent, fontWeight:600 }}>{tr.source}</TableCell>
                <TableCell sx={{ color:T.muted }}>{tr.description}</TableCell>
                <TableCell sx={{ fontWeight:700, color: tr.type === "depense" ? T.red : T.green }}>
                  {tr.type === "depense" ? "-" : "+"}{tr.montant} {tr.devise}
                </TableCell>
                <TableCell>
                  <IconButton size="small" onClick={() => handleDelete(tr._id)} sx={{ color:T.muted }}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow><TableCell colSpan={6} sx={{ textAlign:"center", color:T.muted, py:5 }}>{t("aucuneTransaction")}</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Dialog ajout */}
      <Dialog open={open} onClose={() => setOpen(false)} PaperProps={{ sx:{ bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3 } }}>
        <DialogTitle sx={{ color:T.text, fontFamily:"'Fraunces', serif", fontWeight:900 }}>
          {t("nouvelleTransaction")}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display:"flex", gap:1, mb:2, mt:1 }}>
            <Button
              fullWidth variant={form.type === "revenu" ? "contained" : "outlined"}
              onClick={() => setForm({ ...form, type:"revenu" })}
              sx={{ color: form.type === "revenu" ? "#fff" : T.green, bgcolor: form.type === "revenu" ? T.green : "transparent",
                borderColor:T.green, fontWeight:700 }}>
              <TrendingUpIcon sx={{ mr:1 }} /> {t("revenu")}
            </Button>
            <Button
              fullWidth variant={form.type === "depense" ? "contained" : "outlined"}
              onClick={() => setForm({ ...form, type:"depense" })}
              sx={{ color: form.type === "depense" ? "#fff" : T.red, bgcolor: form.type === "depense" ? T.red : "transparent",
                borderColor:T.red, fontWeight:700 }}>
              <TrendingDownIcon sx={{ mr:1 }} /> {t("depense")}
            </Button>
          </Box>

          <FormControl fullWidth sx={{ mb:2 }}>
            <InputLabel sx={{ color:T.muted }}>{t("source")}</InputLabel>
            <Select value={form.source} label={t("source")} onChange={(e) => setForm({ ...form, source:e.target.value })}
              sx={{ color:T.text, background:"#0a1828", "& fieldset":{ borderColor:T.border }, "& .MuiSvgIcon-root":{ color:T.muted } }}>
              {SOURCES.map(s => <MenuItem key={s} value={s} sx={{ color:T.text }}>{s}</MenuItem>)}
            </Select>
          </FormControl>

          <TextField fullWidth label={t("montant")} type="number" value={form.montant}
            onChange={(e) => setForm({ ...form, montant:e.target.value })}
            sx={{ mb:2, "& label":{ color:T.muted }, "& input":{ color:T.text } }}
            InputProps={{ sx:{ background:"#0a1828", "& fieldset":{ borderColor:T.border } } }} />

          <TextField fullWidth label={t("description")} value={form.description}
            onChange={(e) => setForm({ ...form, description:e.target.value })}
            sx={{ mb:2, "& label":{ color:T.muted }, "& input":{ color:T.text } }}
            InputProps={{ sx:{ background:"#0a1828", "& fieldset":{ borderColor:T.border } } }} />

          <TextField fullWidth label={t("date")} type="date" value={form.date}
            onChange={(e) => setForm({ ...form, date:e.target.value })}
            sx={{ "& label":{ color:T.muted }, "& input":{ color:T.text } }}
            InputProps={{ sx:{ background:"#0a1828", "& fieldset":{ borderColor:T.border } } }} />
        </DialogContent>
        <DialogActions sx={{ p:2 }}>
          <Button onClick={() => setOpen(false)} sx={{ color:T.muted }}>{t("annuler")}</Button>
          <Button variant="contained" onClick={handleAdd} sx={{ bgcolor:T.accent, "&:hover":{ bgcolor:"#c04400" }, fontWeight:700 }}>
            {t("enregistrer")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default FinancesPage;
