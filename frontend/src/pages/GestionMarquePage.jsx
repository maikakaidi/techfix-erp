import React, { useState, useEffect, useCallback } from "react";
import {
  Box, Typography, TextField, Button, Paper, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions, Chip
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import api from "../axiosConfig";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SearchIcon from "@mui/icons-material/Search";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../components/LanguageSwitcher";
import "../styles/techfix.css";

const T = {
  bg:"#06101a", paper:"#0c1c2c", card:"#0f1e30", border:"#1a3050",
  accent:"#e65100", blue:"#2878c8", green:"#1d9468", red:"#b83838",
  purple:"#7848c8", text:"#ddd0b8", muted:"#486070",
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

function GestionMarquePage() {
  const { marque } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [produits, setProduits] = useState([]);
  const [accessoires, setAccessoires] = useState([]);
  const [search, setSearch] = useState("");
  const [editItem, setEditItem] = useState(null);
  const [newProduit, setNewProduit] = useState({ nom:"", prix:"", devise:"FCFA", categorie:"", stock:0 });
  const [newAccessoire, setNewAccessoire] = useState({ nom:"", prix:"", devise:"FCFA", categorie:"", stock:0 });

  const loadProduits = useCallback(async () => {
    try { const res = await api.get(`/modeles?marque=${marque}`); setProduits(res.data); } catch { }
  }, [marque]);

  const loadAccessoires = useCallback(async () => {
    try { const res = await api.get(`/accessoires?marque=${marque}`); setAccessoires(res.data); } catch { }
  }, [marque]);

  useEffect(() => { if (marque) { loadProduits(); loadAccessoires(); } }, [marque, loadProduits, loadAccessoires]);

  const handleAddProduit = async () => {
    if (!newProduit.nom || !newProduit.prix) return alert(t("Le nom et le prix sont obligatoires"));
    try {
      await api.post("/modeles", { marque, nom:newProduit.nom.trim(), prix:Number(newProduit.prix), devise:newProduit.devise||"FCFA", categorie:newProduit.categorie?.trim()||"", stock:Number(newProduit.stock)||0, date:new Date() });
      await loadProduits(); setNewProduit({ nom:"", prix:"", devise:"FCFA", categorie:"", stock:0 });
    } catch (err) { alert(err.response?.data?.error || t("Erreur lors de l'ajout")); }
  };

  const handleAddAccessoire = async () => {
    if (!newAccessoire.nom || !newAccessoire.prix) return alert(t("Le nom et le prix sont obligatoires"));
    try {
      await api.post("/accessoires", { marque, nom:newAccessoire.nom.trim(), prix:Number(newAccessoire.prix), devise:newAccessoire.devise||"FCFA", categorie:newAccessoire.categorie?.trim()||"", stock:Number(newAccessoire.stock)||0, date:new Date() });
      await loadAccessoires(); setNewAccessoire({ nom:"", prix:"", devise:"FCFA", categorie:"", stock:0 });
    } catch (err) { alert(err.response?.data?.error || t("Erreur lors de l'ajout")); }
  };

  const handleAction = async (list, setList, index, type, action) => {
    const item = list[index];
    if (!item?._id) return alert(t("Produit introuvable"));
    try {
      const base = type === "produit" ? `/modeles/${item._id}` : `/accessoires/${item._id}`;
      if (action === "vendre") await api.patch(`${base}/vendre`);
      else if (action === "ajouter") await api.patch(`${base}/ajouter`);
      else if (action === "delete") await api.delete(base);
      if (type === "produit") await loadProduits(); else await loadAccessoires();
    } catch (err) { alert(err.response?.data?.error || t("Erreur lors de l'opération")); }
  };

  const handleSaveEdit = async () => {
    if (!editItem) return;
    try {
      const url = editItem.type === "produit" ? `/modeles/${editItem._id}` : `/accessoires/${editItem._id}`;
      await api.put(url, { ...editItem, prix: Number(editItem.prix) });
      if (editItem.type === "produit") await loadProduits(); else await loadAccessoires();
      setEditItem(null);
    } catch { alert(t("Erreur lors de la modification")); }
  };

  const filterItems = (list) => list.filter(item =>
    (item.nom||"").toLowerCase().includes(search.toLowerCase()) ||
    (item.categorie||"").toLowerCase().includes(search.toLowerCase())
  );

  const stockColor = (stock) => stock > 5 ? T.green : stock > 0 ? "#d4921a" : T.red;

  const renderItem = (item, list, type, index) => (
    <Box key={item._id || index} sx={{
      p:2, mb:1.5, borderRadius:2, bgcolor:T.card, border:`1px solid ${T.border}`,
      display:"flex", justifyContent:"space-between", alignItems:"center",
      "&:hover":{ borderColor: type === "produit" ? T.accent+"50" : T.blue+"50" },
      transition:"all 0.15s",
    }}>
      <Box sx={{ flex:1 }}>
        <Typography sx={{ fontWeight:600, color:T.text, fontSize:14 }}>{item.nom}</Typography>
        <Typography sx={{ color: type === "produit" ? T.accent : T.blue, fontWeight:700, fontSize:15, mt:0.3 }}>
          {item.prix} {item.devise}
        </Typography>
        <Box sx={{ display:"flex", gap:1, mt:0.5, flexWrap:"wrap" }}>
          {item.categorie && <Chip label={item.categorie} size="small" sx={{ bgcolor:T.border, color:T.muted, fontSize:10, height:20 }} />}
          <Chip label={`Stock: ${item.stock}`} size="small"
            sx={{ bgcolor:stockColor(item.stock)+"20", color:stockColor(item.stock), border:`1px solid ${stockColor(item.stock)}40`, fontSize:10, height:20 }} />
        </Box>
      </Box>
      <Box sx={{ display:"flex", gap:0.5 }}>
        <IconButton size="small" onClick={() => handleAction(list, null, index, type, "vendre")}
          title="Vendre" sx={{ color:T.red, bgcolor:T.red+"10", "&:hover":{ bgcolor:T.red+"25" }, borderRadius:1.5 }}>
          <RemoveIcon fontSize="small" />
        </IconButton>
        <IconButton size="small" onClick={() => handleAction(list, null, index, type, "ajouter")}
          title="Ajouter stock" sx={{ color:T.green, bgcolor:T.green+"10", "&:hover":{ bgcolor:T.green+"25" }, borderRadius:1.5 }}>
          <AddIcon fontSize="small" />
        </IconButton>
        <IconButton size="small" onClick={() => setEditItem({ ...item, type })}
          sx={{ color:T.muted, bgcolor:T.border, "&:hover":{ bgcolor:T.muted+"30" }, borderRadius:1.5 }}>
          <EditIcon fontSize="small" />
        </IconButton>
        <IconButton size="small" onClick={() => handleAction(list, null, index, type, "delete")}
          sx={{ color:T.red, bgcolor:T.red+"10", "&:hover":{ bgcolor:T.red+"25" }, borderRadius:1.5 }}>
          <DeleteIcon fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ p:3, bgcolor:T.bg, minHeight:"100vh" }} className="tf-fade-up">
      <LanguageSwitcher />

      <Box sx={{ display:"flex", alignItems:"center", gap:2, mb:3 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/dashboard")}
          sx={{ color:T.muted, border:`1px solid ${T.border}`, "&:hover":{ borderColor:T.accent, color:T.accent } }}>
          {t("retour")}
        </Button>
        <Box>
          <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:900, fontSize:26, color:T.text }}>
            {t("Gestion")} <span style={{ color:T.accent }}>{marque}</span>
          </Typography>
          <Typography sx={{ fontSize:12, color:T.muted }}>{produits.length} produits · {accessoires.length} accessoires</Typography>
        </Box>
      </Box>

      {/* Search */}
      <TextField fullWidth placeholder={t("Rechercher nom ou catégorie")} value={search}
        onChange={(e) => setSearch(e.target.value)} sx={{ ...inputSx, mb:3 }}
        InputProps={{ startAdornment: <SearchIcon sx={{ color:T.muted, mr:1 }} /> }} />

      <Box sx={{ display:"flex", gap:3, flexWrap:"wrap" }}>
        {/* PRODUITS */}
        <Paper sx={{ flex:1, minWidth:280, p:3, bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3 }}>
          <Box sx={{ display:"flex", alignItems:"center", gap:1, mb:2 }}>
            <Box sx={{ width:32, height:32, borderRadius:2, bgcolor:T.accent+"20", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>📱</Box>
            <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:700, fontSize:16, color:T.text }}>{t("Portables")}</Typography>
            <Chip label={produits.length} size="small" sx={{ ml:"auto", bgcolor:T.accent+"20", color:T.accent, fontWeight:700 }} />
          </Box>
          <Box sx={{ display:"flex", flexDirection:"column", gap:1, mb:2 }}>
            <TextField label={t("Nom")} fullWidth size="small" sx={inputSx} value={newProduit.nom} onChange={(e) => setNewProduit({ ...newProduit, nom:e.target.value })} />
            <TextField label={t("Catégorie")} fullWidth size="small" sx={inputSx} value={newProduit.categorie} onChange={(e) => setNewProduit({ ...newProduit, categorie:e.target.value })} />
            <TextField label={t("Prix")} type="number" fullWidth size="small" sx={inputSx} value={newProduit.prix} onChange={(e) => setNewProduit({ ...newProduit, prix:e.target.value })} />
            <Button variant="contained" startIcon={<AddIcon />} onClick={handleAddProduit} fullWidth
              sx={{ bgcolor:T.accent, fontWeight:700, "&:hover":{ bgcolor:"#c04400" } }}>
              {t("Ajouter Produit")}
            </Button>
          </Box>
          <Box>
            {filterItems(produits).map((item, i) => renderItem(item, produits, "produit", i))}
          </Box>
        </Paper>

        {/* ACCESSOIRES */}
        <Paper sx={{ flex:1, minWidth:280, p:3, bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3 }}>
          <Box sx={{ display:"flex", alignItems:"center", gap:1, mb:2 }}>
            <Box sx={{ width:32, height:32, borderRadius:2, bgcolor:T.blue+"20", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>🎧</Box>
            <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:700, fontSize:16, color:T.text }}>{t("Accessoires")}</Typography>
            <Chip label={accessoires.length} size="small" sx={{ ml:"auto", bgcolor:T.blue+"20", color:T.blue, fontWeight:700 }} />
          </Box>
          <Box sx={{ display:"flex", flexDirection:"column", gap:1, mb:2 }}>
            <TextField label={t("Nom")} fullWidth size="small" sx={inputSx} value={newAccessoire.nom} onChange={(e) => setNewAccessoire({ ...newAccessoire, nom:e.target.value })} />
            <TextField label={t("Catégorie")} fullWidth size="small" sx={inputSx} value={newAccessoire.categorie} onChange={(e) => setNewAccessoire({ ...newAccessoire, categorie:e.target.value })} />
            <TextField label={t("Prix")} type="number" fullWidth size="small" sx={inputSx} value={newAccessoire.prix} onChange={(e) => setNewAccessoire({ ...newAccessoire, prix:e.target.value })} />
            <Button variant="contained" startIcon={<AddIcon />} onClick={handleAddAccessoire} fullWidth
              sx={{ bgcolor:T.blue, fontWeight:700, "&:hover":{ bgcolor:"#1a5fa8" } }}>
              {t("Ajouter Accessoire")}
            </Button>
          </Box>
          <Box>
            {filterItems(accessoires).map((item, i) => renderItem(item, accessoires, "accessoire", i))}
          </Box>
        </Paper>
      </Box>

      {/* Modal Modification */}
      <Dialog open={!!editItem} onClose={() => setEditItem(null)}
        PaperProps={{ sx:{ bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3 } }}>
        <DialogTitle sx={{ color:T.text, fontFamily:"'Fraunces', serif", fontWeight:700, borderBottom:`1px solid ${T.border}` }}>
          {t("Modifier")} {editItem?.type === "produit" ? t("Produit") : t("Accessoire")}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt:2, display:"flex", flexDirection:"column", gap:2 }}>
            <TextField label={t("Nom")} fullWidth sx={inputSx} value={editItem?.nom||""} onChange={(e) => setEditItem({ ...editItem, nom:e.target.value })} />
            <TextField label={t("Catégorie")} fullWidth sx={inputSx} value={editItem?.categorie||""} onChange={(e) => setEditItem({ ...editItem, categorie:e.target.value })} />
            <TextField label={t("Prix")} type="number" fullWidth sx={inputSx} value={editItem?.prix||""} onChange={(e) => setEditItem({ ...editItem, prix:e.target.value })} />
          </Box>
        </DialogContent>
        <DialogActions sx={{ borderTop:`1px solid ${T.border}`, px:3, py:2 }}>
          <Button onClick={() => setEditItem(null)} sx={{ color:T.muted }}>{t("Annuler")}</Button>
          <Button variant="contained" onClick={handleSaveEdit} sx={{ bgcolor:T.accent, fontWeight:700 }}>{t("Sauvegarder")}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default GestionMarquePage;
