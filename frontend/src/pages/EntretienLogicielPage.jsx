import React, { useState, useEffect, useCallback } from "react";
import {
  Box, Typography, TextField, Button, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, IconButton, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, FormControl, InputLabel, Select, MenuItem
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import jsPDF from "jspdf";
import api from "../axiosConfig";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../components/LanguageSwitcher";
import "../styles/techfix.css";

const T = {
  bg:"#06101a", paper:"#0c1c2c", border:"#1a3050",
  accent:"#1d9468", green:"#1d9468", red:"#b83838", text:"#ddd0b8", muted:"#486070",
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

const selectSx = { color:T.text, background:"#0a1828", "& fieldset":{ borderColor:T.border }, "& .MuiSvgIcon-root":{ color:T.muted } };

function EntretienLogicielPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [periode, setPeriode] = useState("all");
  const [statutFilter, setStatutFilter] = useState("all");
  const [formData, setFormData] = useState({ marque:"", modele:"", nomClient:"", numeroClient:"", typeService:"", prix:"", devise:"FCFA" });
  const [editingId, setEditingId] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);

  const loadItems = useCallback(async () => {
    try {
      let url = `/entretien-logiciel?periode=${periode}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (statutFilter !== "all") url += `&statut=${statutFilter}`;
      const res = await api.get(url); setItems(res.data);
    } catch (err) { console.error(err); }
  }, [periode, search, statutFilter]);

  useEffect(() => { loadItems(); }, [loadItems]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, prix: Number(formData.prix) };
      if (editingId) await api.put(`/entretien-logiciel/${editingId}`, payload);
      else await api.post("/entretien-logiciel", payload);
      setFormData({ marque:"", modele:"", nomClient:"", numeroClient:"", typeService:"", prix:"", devise:"FCFA" });
      setEditingId(null); setOpenDialog(false); loadItems();
    } catch { alert(t("Erreur lors de l'opération")); }
  };

  const handleEdit = (item) => { setFormData(item); setEditingId(item._id); setOpenDialog(true); };
  const handleDelete = async (id) => {
    if (!window.confirm(t("Supprimer ce service ?"))) return;
    try { await api.delete(`/entretien-logiciel/${id}`); loadItems(); } catch { alert(t("Erreur suppression")); }
  };
  const handleValiderPaye = async (id) => {
    if (!window.confirm(t("Valider comme payé et ajouter aux finances ?"))) return;
    try { await api.patch(`/entretien-logiciel/${id}/valider`); loadItems(); } catch { alert(t("Erreur validation")); }
  };
  const generatePDF = (item) => {
    const doc = new jsPDF();
    doc.setFontSize(18); doc.text(t("Reçu - Entretien Logiciel"), 105, 20, { align:"center" });
    doc.setFontSize(12);
    doc.text(`${t("Client")}: ${item.nomClient}`, 20, 50);
    doc.text(`${t("Téléphone")}: ${item.numeroClient}`, 20, 60);
    doc.text(`${t("Appareil")}: ${item.marque} ${item.modele}`, 20, 70);
    doc.text(`${t("Service")}: ${item.typeService}`, 20, 80);
    doc.text(`${t("Montant")}: ${item.prix} ${item.devise}`, 20, 100);
    doc.save(`Entretien_${item.nomClient}.pdf`);
  };

  return (
    <Box sx={{ p:3, bgcolor:T.bg, minHeight:"100vh" }} className="tf-fade-up">
      <LanguageSwitcher />
      <Box sx={{ display:"flex", alignItems:"center", justifyContent:"space-between", mb:3 }}>
        <Box sx={{ display:"flex", alignItems:"center", gap:2 }}>
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/dashboard")}
            sx={{ color:T.muted, border:`1px solid ${T.border}`, "&:hover":{ borderColor:T.accent, color:T.accent } }}>
            {t("retour")}
          </Button>
          <Box>
            <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:900, fontSize:24, color:T.text }}>🛠️ {t("entretienLogiciel")}</Typography>
            <Typography sx={{ fontSize:12, color:T.muted }}>{items.length} enregistrement(s)</Typography>
          </Box>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />}
          onClick={() => { setEditingId(null); setFormData({ marque:"", modele:"", nomClient:"", numeroClient:"", typeService:"", prix:"", devise:"FCFA" }); setOpenDialog(true); }}
          sx={{ bgcolor:T.accent, fontWeight:700, "&:hover":{ bgcolor:"#157a50" } }}>
          {t("Nouveau Service")}
        </Button>
      </Box>

      <Box sx={{ display:"flex", gap:2, mb:3, flexWrap:"wrap" }}>
        <TextField placeholder={t("Rechercher client, modèle ou service")} value={search}
          onChange={(e) => setSearch(e.target.value)} sx={{ ...inputSx, minWidth:300 }}
          InputProps={{ startAdornment: <SearchIcon sx={{ color:T.muted, mr:1 }} /> }} />
        <FormControl sx={{ minWidth:160 }}>
          <InputLabel sx={{ color:T.muted }}>{t("Période")}</InputLabel>
          <Select value={periode} label={t("Période")} onChange={(e) => setPeriode(e.target.value)} sx={selectSx}>
            <MenuItem value="all">{t("Toutes")}</MenuItem><MenuItem value="day">{t("Aujourd'hui")}</MenuItem>
            <MenuItem value="month">{t("Ce mois")}</MenuItem><MenuItem value="year">{t("Cette année")}</MenuItem>
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth:160 }}>
          <InputLabel sx={{ color:T.muted }}>{t("Statut")}</InputLabel>
          <Select value={statutFilter} label={t("Statut")} onChange={(e) => setStatutFilter(e.target.value)} sx={selectSx}>
            <MenuItem value="all">{t("Tous")}</MenuItem><MenuItem value="En cours">{t("En cours")}</MenuItem><MenuItem value="Payé">{t("Payé")}</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <TableContainer component={Paper} sx={{ bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor:T.accent+"20" }}>
              {[t("Date"),t("Client"),t("Appareil"),t("Type de Service"),t("Prix"),t("Statut"),t("Actions")].map(h => (
                <TableCell key={h} sx={{ color:T.text, fontWeight:700, borderBottom:`1px solid ${T.border}`, fontSize:12 }}>{h.toUpperCase()}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {items.length > 0 ? items.map((item) => (
              <TableRow key={item._id} sx={{ "&:hover":{ bgcolor:T.border+"30" } }}>
                <TableCell sx={{ color:T.muted, fontSize:12 }}>{new Date(item.date || item.createdAt).toLocaleDateString()}</TableCell>
                <TableCell sx={{ color:T.text, fontWeight:500 }}>{item.nomClient}</TableCell>
                <TableCell sx={{ color:T.muted }}>{item.marque} {item.modele}</TableCell>
                <TableCell sx={{ color:T.muted }}>{item.typeService}</TableCell>
                <TableCell sx={{ color:T.text, fontWeight:600 }}>{item.prix} {item.devise}</TableCell>
                <TableCell>
                  <Chip label={item.statut} size="small"
                    sx={{ bgcolor:item.statut==="Payé"?T.green+"20":T.muted+"20", color:item.statut==="Payé"?T.green:T.muted, border:`1px solid ${item.statut==="Payé"?T.green+"40":T.border}`, fontWeight:600 }} />
                </TableCell>
                <TableCell>
                  <Box sx={{ display:"flex", gap:0.5 }}>
                    <IconButton size="small" onClick={() => handleEdit(item)} sx={{ color:T.accent }}><EditIcon fontSize="small" /></IconButton>
                    <IconButton size="small" onClick={() => handleDelete(item._id)} sx={{ color:T.red }}><DeleteIcon fontSize="small" /></IconButton>
                    {item.statut !== "Payé" && <IconButton size="small" onClick={() => handleValiderPaye(item._id)} sx={{ color:T.green }}><CheckCircleIcon fontSize="small" /></IconButton>}
                    <IconButton size="small" onClick={() => generatePDF(item)} sx={{ color:T.muted }}><PictureAsPdfIcon fontSize="small" /></IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow><TableCell colSpan={7} sx={{ textAlign:"center", color:T.muted, py:5 }}>{t("Aucun service trouvé")}</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} fullWidth
        PaperProps={{ sx:{ bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3 } }}>
        <DialogTitle sx={{ color:T.text, fontFamily:"'Fraunces', serif", fontWeight:700, borderBottom:`1px solid ${T.border}` }}>
          {editingId ? t("Modifier Service") : t("Nouveau Service")}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt:2, display:"flex", flexDirection:"column", gap:2 }}>
            {[{l:t("Marque"),k:"marque"},{l:t("Modèle"),k:"modele"},{l:t("Nom Client"),k:"nomClient"},{l:t("Numéro Client"),k:"numeroClient"},{l:t("Type de Service"),k:"typeService"}].map(f => (
              <TextField key={f.k} label={f.l} fullWidth sx={inputSx} value={formData[f.k]} onChange={(e) => setFormData({ ...formData, [f.k]: e.target.value })} />
            ))}
            <TextField label={t("Prix")} type="number" fullWidth sx={inputSx} value={formData.prix} onChange={(e) => setFormData({ ...formData, prix: e.target.value })} />
          </Box>
        </DialogContent>
        <DialogActions sx={{ borderTop:`1px solid ${T.border}`, px:3, py:2 }}>
          <Button onClick={() => setOpenDialog(false)} sx={{ color:T.muted }}>{t("Annuler")}</Button>
          <Button variant="contained" onClick={handleSubmit} sx={{ bgcolor:T.accent, fontWeight:700 }}>
            {editingId ? t("Modifier") : t("Enregistrer")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default EntretienLogicielPage;
