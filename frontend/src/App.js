import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import "./i18n";

// 🎨 Thème MUI (ÉTAPE 3)
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { techfixTheme } from "./styles/techfixTheme";
import "./styles/techfix.css";

// Pages
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import GestionMarquePage from "./pages/GestionMarquePage";
import VentesPage from "./pages/VentesPage";
import ReparationPage from "./pages/ReparationPage";
import DecodagePage from "./pages/DecodagePage";
import EntretienLogicielPage from "./pages/EntretienLogicielPage";
import ParametresPage from "./pages/ParametresPage";
import FinancesPage from "./pages/FinancesPage";
import AbonnementPage from "./pages/AbonnementPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import HelpPage from "./pages/HelpPage";

// 🔒 Route protégée (authentification)
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
};

// 🔐 Route ADMIN
const AdminRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user || user.role !== "admin") {
    return <Navigate to="/dashboard" />;
  }
  return children;
};

function App() {
  return (
    <ThemeProvider theme={techfixTheme}>
      <CssBaseline />
      <Router>
        <Routes>
          {/* Routes publiques */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Routes protégées */}
          <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
          <Route path="/ventes" element={<PrivateRoute><VentesPage /></PrivateRoute>} />
          <Route path="/reparations" element={<PrivateRoute><ReparationPage /></PrivateRoute>} />
          <Route path="/gestion/:marque" element={<PrivateRoute><GestionMarquePage /></PrivateRoute>} />
          <Route path="/parametres" element={<PrivateRoute><ParametresPage /></PrivateRoute>} />
          <Route path="/finances" element={<PrivateRoute><FinancesPage /></PrivateRoute>} />
          <Route path="/depenses" element={<PrivateRoute><FinancesPage initialType="depense" /></PrivateRoute>} />
          <Route path="/abonnements" element={<PrivateRoute><AbonnementPage /></PrivateRoute>} />
          <Route path="/decodage" element={<PrivateRoute><DecodagePage /></PrivateRoute>} />
          <Route path="/entretien-logiciel" element={<PrivateRoute><EntretienLogicielPage /></PrivateRoute>} />
          <Route path="/help" element={<PrivateRoute><HelpPage /></PrivateRoute>} />

          {/* Admin */}
          <Route path="/admin" element={<PrivateRoute><AdminRoute><AdminDashboardPage /></AdminRoute></PrivateRoute>} />

          {/* Redirections */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;