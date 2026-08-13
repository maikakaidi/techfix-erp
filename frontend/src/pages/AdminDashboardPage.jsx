import React, { useEffect, useState } from "react";
import {
  Box, Typography, Paper, CircularProgress, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Chip, AppBar, Toolbar
} from "@mui/material";
import { Store, Refresh, LockReset, Delete, Verified, AdminPanelSettings } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import api from "../api";
import "../styles/techfix.css";

const T = {
  bg:"#06101a", sidebar:"#091522", paper:"#0c1c2c", card:"#0f1e30", border:"#1a3050",
  accent:"#e65100", gold:"#d4921a", blue:"#2878c8", green:"#1d9468", red:"#b83838",
  text:"#ddd0b8", muted:"#486070",
};

const StatCard = ({ icon: Icon, value, label, color }) => (
  <Paper sx={{ p:3, bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3, display:"flex", alignItems:"center", gap:2 }}>
    <Box sx={{ width:50, height:50, borderRadius:2, bgcolor:color+"20", display:"flex", alignItems:"center", justifyContent:"center" }}>
      <Icon sx={{ color, fontSize:26 }} />
    </Box>
    <Box>
      <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:900, fontSize:30, color, lineHeight:1 }}>{value}</Typography>
      <Typography sx={{ fontSize:12, color:T.muted, mt:0.3 }}>{label}</Typography>
    </Box>
  </Paper>
);

function AdminDashboardPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalBoutiques:0, boutiques:[] });
  const [promotion, setPromotion] = useState("");

  const loadDashboard = async () => {
    try {
      const res = await api.get("/admin-dashboard");
      setStats(res.data);
    } catch { alert("Erreur chargement admin"); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadDashboard(); }, []);

  const sendPromotion = async () => {
    if (!promotion) return alert("Message vide");
    try {
      await api.post("/admin-settings/promotion", { messagePromotion:promotion });
      alert("Promotion envoyée ✅"); setPromotion("");
    } catch { alert("Erreur"); }
  };

  const resetPassword = async (id) => {
    if (!window.confirm("Réinitialiser mot de passe à 123456 ?")) return;
    try { await api.put(`/admin-dashboard/reset-password/${id}`); alert("Mot de passe réinitialisé ✅"); } catch { alert("Erreur reset"); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Supprimer cette boutique ?")) return;
    try { await api.delete(`/admin-dashboard/user/${id}`); alert("Boutique supprimée ✅"); loadDashboard(); } catch { alert("Erreur suppression"); }
  };

  const activateSubscription = async (id) => {
    try { await api.post(`/abonnements/${id}`); alert("Abonnement activé ✅"); loadDashboard(); } catch { alert("Erreur activation"); }
  };

  const renewSubscription = async (id) => {
    try { await api.put(`/abonnements/${id}/renouveler`); alert("Abonnement renouvelé ✅"); loadDashboard(); } catch { alert("Erreur renouvellement"); }
  };

  const logout = () => { localStorage.clear(); navigate("/login"); };

  if (loading) return (
    <Box sx={{ height:"100vh", display:"flex", justifyContent:"center", alignItems:"center", bgcolor:T.bg }}>
      <CircularProgress sx={{ color:T.accent }} />
    </Box>
  );

  const actifs = stats.boutiques.filter(b => b.joursRestants > 0).length;
  const expires = stats.boutiques.filter(b => b.joursRestants <= 0).length;

  return (
    <Box sx={{ bgcolor:T.bg, minHeight:"100vh" }} className="tf-fade-up">

      {/* HEADER */}
      <AppBar position="sticky" elevation={0}
        sx={{ bgcolor:T.sidebar, borderBottom:`1px solid ${T.border}` }}>
        <Toolbar sx={{ justifyContent:"space-between" }}>
          <Box sx={{ display:"flex", alignItems:"center", gap:1.5 }}>
            <AdminPanelSettings sx={{ color:T.gold, fontSize:28 }} />
            <Box>
              <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:900, fontSize:18, color:T.text, lineHeight:1 }}>
                SUPER ADMIN
              </Typography>
              <Typography sx={{ fontSize:11, color:T.muted }}>TechFix — Panneau d'administration</Typography>
            </Box>
          </Box>
          <Button variant="contained" onClick={logout}
            sx={{ bgcolor:T.red, fontWeight:700, "&:hover":{ bgcolor:"#900e0e" } }}>
            Déconnexion
          </Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ p:3 }}>
        <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:900, fontSize:24, color:T.text, mb:3 }}>
          Dashboard Administrateur
        </Typography>

        {/* STATS */}
        <Box sx={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(200px, 1fr))", gap:2, mb:4 }}>
          <StatCard icon={Store}  value={stats.totalBoutiques} label="Boutiques totales"  color={T.accent} />
          <StatCard icon={Verified} value={actifs}  label="Abonnements actifs"  color={T.green} />
          <StatCard icon={Delete}   value={expires} label="Abonnements expirés" color={T.red}   />
        </Box>

        {/* PROMOTION */}
        <Paper sx={{ p:3, mb:4, bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3 }}>
          <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:700, fontSize:16, color:T.text, mb:2 }}>
            📢 Envoyer une promotion
          </Typography>
          <TextField fullWidth multiline rows={3} value={promotion}
            onChange={(e) => setPromotion(e.target.value)}
            placeholder="Message promotionnel à diffuser à tous les utilisateurs..."
            sx={{
              mb:2,
              "& .MuiOutlinedInput-root": {
                background:"#0a1828", color:T.text,
                "& fieldset":{ borderColor:T.border },
                "&:hover fieldset":{ borderColor:T.gold+"60" },
                "&.Mui-focused fieldset":{ borderColor:T.gold },
              },
              "& textarea":{ color:T.text },
            }}
          />
          <Button variant="contained" onClick={sendPromotion}
            sx={{ bgcolor:T.gold, color:"#000", fontWeight:700, "&:hover":{ bgcolor:"#b87a10" } }}>
            📤 Envoyer la promotion
          </Button>
        </Paper>

        {/* TABLE BOUTIQUES */}
        <Paper sx={{ bgcolor:T.paper, border:`1px solid ${T.border}`, borderRadius:3, overflow:"hidden" }}>
          <Box sx={{ p:3, borderBottom:`1px solid ${T.border}` }}>
            <Typography sx={{ fontFamily:"'Fraunces', serif", fontWeight:700, fontSize:16, color:T.text }}>
              🏪 Liste des boutiques
            </Typography>
          </Box>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor:T.accent+"20" }}>
                  {["Nom","Téléphone","Statut","Jours restants","Actions"].map(h => (
                    <TableCell key={h} sx={{ color:T.text, fontWeight:700, fontSize:11, letterSpacing:"0.06em", borderBottom:`1px solid ${T.border}` }}>
                      {h.toUpperCase()}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {stats.boutiques.map((item) => (
                  <TableRow key={item._id} sx={{ "&:hover":{ bgcolor:T.border+"30" } }}>
                    <TableCell sx={{ color:T.text, fontWeight:500 }}>{item.nom}</TableCell>
                    <TableCell sx={{ color:T.muted }}>{item.telephone}</TableCell>
                    <TableCell>
                      {item.joursRestants <= 0
                        ? <Chip label="Expiré" size="small" sx={{ bgcolor:T.red+"20", color:T.red, border:`1px solid ${T.red}40`, fontWeight:600 }} />
                        : <Chip icon={<Verified sx={{ fontSize:"14px !important", color:`${T.green} !important` }} />} label="Actif" size="small" sx={{ bgcolor:T.green+"20", color:T.green, border:`1px solid ${T.green}40`, fontWeight:600 }} />
                      }
                    </TableCell>
                    <TableCell sx={{ color: item.joursRestants > 30 ? T.green : item.joursRestants > 0 ? T.gold : T.red, fontWeight:600 }}>
                      {item.joursRestants} jours
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display:"flex", flexWrap:"wrap", gap:0.8 }}>
                        <Button size="small" variant="contained" onClick={() => activateSubscription(item._id)}
                          sx={{ bgcolor:T.green+"dd", fontSize:11, fontWeight:600, py:0.4, "&:hover":{ bgcolor:T.green } }}>
                          Activer
                        </Button>
                        <Button size="small" variant="contained" startIcon={<Refresh sx={{ fontSize:"14px !important" }} />}
                          onClick={() => renewSubscription(item._id)}
                          sx={{ bgcolor:T.blue+"dd", fontSize:11, fontWeight:600, py:0.4, "&:hover":{ bgcolor:T.blue } }}>
                          Renouveler
                        </Button>
                        <Button size="small" variant="contained" startIcon={<LockReset sx={{ fontSize:"14px !important" }} />}
                          onClick={() => resetPassword(item._id)}
                          sx={{ bgcolor:T.gold+"dd", color:"#000", fontSize:11, fontWeight:600, py:0.4, "&:hover":{ bgcolor:T.gold } }}>
                          Reset
                        </Button>
                        <Button size="small" variant="contained" startIcon={<Delete sx={{ fontSize:"14px !important" }} />}
                          onClick={() => deleteUser(item._id)}
                          sx={{ bgcolor:T.red+"dd", fontSize:11, fontWeight:600, py:0.4, "&:hover":{ bgcolor:T.red } }}>
                          Supprimer
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>
    </Box>
  );
}

export default AdminDashboardPage;
