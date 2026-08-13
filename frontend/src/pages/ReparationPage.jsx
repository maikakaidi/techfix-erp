import React, { useState, useEffect, useCallback } from "react";
import {
  Box, Typography, TextField, Button, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, MenuItem, Select, FormControl, InputLabel,
  IconButton, Chip, Dialog, DialogTitle, DialogContent, DialogActions
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import jsPDF from "jspdf";
import api from "../axiosConfig";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../components/LanguageSwitcher";
import "../styles/techfix.css";

const T = {
  bg:"#06101a", paper:"#0c1c2c", card:"#0f1e30", border:"#1a3050",
  accent:"#e65100", green:"#1d9468", red:"#b83838", text:"#ddd0b8", muted:"#486070",
};

const inputSx = {
  "& .MuiOutlinedInput-root": {
    background: "#0a1828", color: T.text,
    "& fieldset": { borderColor: T.border },
    "&:hover fieldset": { borderColor: T.accent + "60" },
    "&.Mui-focused fieldset": { borderColor: T.accent },
  },
  "& .MuiInputLabel-root": { color: T.muted },
  "& input, & textarea": { color: T.text },
};

function ReparationPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [reparations, setReparations] = useState([]);
  const [search, setSearch] = useState("");
  const [periode, setPeriode] = useState("all");
  const [statutFilter, setStatutFilter] = useState("all");
  const [formData, setFormData] = useState({ marque:"", modele:"", nomClient:"", numeroClient:"", panne:"", prixReparation:"", devise:"FCFA" });
  const [editingId, setEditingId] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);

  const loadReparations = useCallback(async () => {
    try {
      let url = `/reparations?periode=${periode}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (statutFilter !== "all") url += `&statut=${statutFilter}`;
      const res = await api.get(url);
      setReparations(res.data);
    } catch (err) { console.error(err); }
  }, [periode, search, statutFilter]);

  useEffect(() => { loadReparations(); }, [loadReparations]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.marque || !formData.modele || !formData.nomClient || !formData.panne || !formData.prixReparation) {
      return alert(t("Veuillez remplir tous les champs obligatoires"));
    }
    try {
      const payload = { ...formData, prixReparation: Number(formData.prixReparation) };
      if (editingId) await api.put(`/reparations/${editingId}`, payload);
      else await api.post("/reparations", payload);
      setFormData({ marque:"", modele:"", nomClient:"", numeroClient:"", panne:"", prixReparation:"", devise:"FCFA" });
      setEditingId(null); setOpenDialog(false); loadReparations();
    } catch (err) { alert(err.response?.data?.error || t("Erreur lors de l'enregistrement")); }
  };

  const handleEdit = (rep) => {
    setFormData({ marque:rep.marque, modele:rep.modele, nomClient:rep.nomClient, numeroClient:rep.numeroClient||"", panne:rep.panne, prixReparation:rep.prixReparation, devise:rep.devise });
    setEditingId(rep._id); setOpenDialog(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t("Voulez-vous vraiment supprimer cette réparation ?"))) return;
    try { await api.delete(`/reparations/${id}`); loadReparations(); } catch { alert(t("Erreur lors de la suppression")); }
  };

  const handleValiderSortie = async (id) => {
    if (!window.confirm(t("Valider sortie et marquer comme payé ?"))) return;
    try { await api.patch(`/reparations/${id}/valider`); loadReparations(); } catch { alert(t("Erreur lors de la validation")); }
  };

  const generateRecuPDF = (item) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text(t("Reçu - Service Réparation"), 105, 20, { align:"center" });
    doc.setFontSize(12);
    doc.text(`${t("Client")}: ${item.nomClient}`, 20, 50);
    doc.text(`${t("Appareil")}: ${item.marque} ${item.modele}`, 20, 60);
    doc.text(`${t("Panne")}: ${item.panne}`, 20, 70);
    doc.text(`${t("Montant")}: ${item.prixReparation} ${item.devise}`, 20, 90);
    doc.save(`Reparation_${item.nomClient}.pdf`);
  };

  const selectSx = {
    color: T.text,
    "& fieldset": { borderColor: T.border },
    "& .MuiSvgIcon-root": { color: T.muted },
    background: "#0a1828",
  };

  return (
    <Box sx={{ p: 3, bgcolor: T.bg, minHeight: "100vh" }} className="tf-fade-up">
      <LanguageSwitcher />

      {/* Header */}
      <Box sx={{ display:"flex", alignItems:"center", justifyContent:"space-between", mb: 3 }}>
        <Box sx={{ display:"flex", alignItems:"center", gap: 2 }}>
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/dashboard")}
            sx={{ color: T.muted, border:`1px solid ${T.border}`, "&:hover":{borderColor:T.accent, color:T.accent} }}>
            {t("retour")}
          </Button>
          <Box>
            <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:900, fontSize:24, color:T.text }}>
              🔧 {t("reparations")}
            </Typography>
            <Typography sx={{ fontSize:12, color:T.muted }}>{reparations.length} enregistrement(s)</Typography>
          </Box>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />}
          onClick={() => { setEditingId(null); setFormData({ marque:"", modele:"", nomClient:"", numeroClient:"", panne:"", prixReparation:"", devise:"FCFA" }); setOpenDialog(true); }}
          sx={{ bgcolor:T.accent, fontWeight:700, "&:hover":{ bgcolor:"#c04400" } }}>
          {t("Nouvelle Réparation")}
        </Button>
      </Box>

      {/* Filtres */}
      <Box sx={{ display:"flex", gap:2, mb:3, flexWrap:"wrap" }}>
        <TextField placeholder={t("Rechercher client, modèle ou panne")} value={search}
          onChange={(e) => setSearch(e.target.value)} sx={{ ...inputSx, minWidth:300 }}
          InputProps={{ startAdornment: <SearchIcon sx={{ color:T.muted, mr:1 }} /> }} />

        <FormControl sx={{ minWidth:160 }}>
          <InputLabel sx={{ color:T.muted }}>{t("Période")}</InputLabel>
          <Select value={periode} label={t("Période")} onChange={(e) => setPeriode(e.target.value)} sx={selectSx}>
            <MenuItem value="all">{t("Toutes")}</MenuItem>
            <MenuItem value="day">{t("Aujourd'hui")}</MenuItem>
            <MenuItem value="month">{t("Ce mois")}</MenuItem>
            <MenuItem value="year">{t("Cette année")}</MenuItem>
          </Select>
        </FormControl>

        <FormControl sx={{ minWidth:160 }}>
          <InputLabel sx={{ color:T.muted }}>{t("Statut")}</InputLabel>
          <Select value={statutFilter} label={t("Statut")} onChange={(e) => setStatutFilter(e.target.value)} sx={selectSx}>
            <MenuItem value="all">{t("Tous")}</MenuItem>
            <MenuItem value="En cours">{t("En cours")}</MenuItem>
            <MenuItem value="Sortie">{t("Sortie")}</MenuItem>
            <MenuItem value="Payé">{t("Payé")}</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Tableau */}
      <TableContainer component={Paper} sx={{ bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: T.accent + "20" }}>
              {[t("Date Entrée"),t("Client"),t("Appareil"),t("Panne"),t("Prix"),t("Statut"),t("Actions")].map(h => (
                <TableCell key={h} sx={{ color:T.text, fontWeight:700, borderBottom:`1px solid ${T.border}`, fontSize:12, letterSpacing:"0.05em" }}>{h.toUpperCase()}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {reparations.length > 0 ? reparations.map((rep) => (
              <TableRow key={rep._id} sx={{ "&:hover":{ bgcolor:T.border+"30" } }}>
                <TableCell sx={{ color:T.muted, fontSize:12 }}>{new Date(rep.dateEntree).toLocaleDateString()}</TableCell>
                <TableCell sx={{ color:T.text, fontWeight:500 }}>{rep.nomClient}</TableCell>
                <TableCell sx={{ color:T.muted }}>{rep.marque} {rep.modele}</TableCell>
                <TableCell sx={{ color:T.muted }}>{rep.panne}</TableCell>
                <TableCell sx={{ color:T.text, fontWeight:600 }}>{rep.prixReparation} {rep.devise}</TableCell>
                <TableCell>
                  <Chip label={rep.statut} size="small"
                    sx={{ bgcolor: rep.statut==="Payé" ? T.green+"20" : T.muted+"20", color: rep.statut==="Payé" ? T.green : T.muted, border:`1px solid ${rep.statut==="Payé" ? T.green+"40" : T.border}`, fontWeight:600 }} />
                </TableCell>
                <TableCell>
                  <Box sx={{ display:"flex", gap:0.5 }}>
                    <IconButton size="small" onClick={() => handleEdit(rep)} sx={{ color:T.accent, "&:hover":{ bgcolor:T.accent+"15" } }}><EditIcon fontSize="small" /></IconButton>
                    <IconButton size="small" onClick={() => handleDelete(rep._id)} sx={{ color:T.red, "&:hover":{ bgcolor:T.red+"15" } }}><DeleteIcon fontSize="small" /></IconButton>
                    {rep.statut !== "Payé" && (
                      <IconButton size="small" onClick={() => handleValiderSortie(rep._id)} sx={{ color:T.green, "&:hover":{ bgcolor:T.green+"15" } }}><CheckCircleIcon fontSize="small" /></IconButton>
                    )}
                    <IconButton size="small" onClick={() => generateRecuPDF(rep)} sx={{ color:T.muted, "&:hover":{ bgcolor:T.border } }}><PictureAsPdfIcon fontSize="small" /></IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={7} sx={{ textAlign:"center", color:T.muted, py:5 }}>{t("Aucune réparation trouvée")}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Dialog */}
      <Dialog open={openDialog} onClose={() => { setOpenDialog(false); setEditingId(null); }} maxWidth="sm" fullWidth
        PaperProps={{ sx: { bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3 } }}>
        <DialogTitle sx={{ color:T.text, fontFamily:"'Fraunces', serif", fontWeight:700, borderBottom:`1px solid ${T.border}` }}>
          {editingId ? t("Modifier Réparation") : t("Nouvelle Réparation")}
        </DialogTitle>
        <DialogContent sx={{ mt:2 }}>
          <Box sx={{ display:"flex", flexDirection:"column", gap:2, mt:1 }}>
            {[
              { label:t("Marque"), key:"marque" }, { label:t("Modèle / Téléphone"), key:"modele" },
              { label:t("Nom du Client"), key:"nomClient" }, { label:t("Numéro du Client"), key:"numeroClient" },
            ].map(f => (
              <TextField key={f.key} label={f.label} fullWidth sx={inputSx} value={formData[f.key]}
                onChange={(e) => setFormData({ ...formData, [f.key]: e.target.value })} />
            ))}
            <TextField label={t("Description de la Panne")} fullWidth multiline rows={3} sx={inputSx}
              value={formData.panne} onChange={(e) => setFormData({ ...formData, panne: e.target.value })} />
            <TextField label={t("Prix de la Réparation")} type="number" fullWidth sx={inputSx}
              value={formData.prixReparation} onChange={(e) => setFormData({ ...formData, prixReparation: e.target.value })} />
          </Box>
        </DialogContent>
        <DialogActions sx={{ borderTop:`1px solid ${T.border}`, px:3, py:2 }}>
          <Button onClick={() => { setOpenDialog(false); setEditingId(null); }} sx={{ color:T.muted }}>{t("Annuler")}</Button>
          <Button variant="contained" onClick={handleSubmit} sx={{ bgcolor:T.accent, fontWeight:700, "&:hover":{ bgcolor:"#c04400" } }}>
            {editingId ? t("Modifier") : t("Enregistrer")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default ReparationPage;
