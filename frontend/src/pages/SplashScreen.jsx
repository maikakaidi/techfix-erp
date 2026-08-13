import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "../styles/techfix.css";

export default function SplashScreen() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    const timer = setTimeout(() => navigate("/login"), 2500);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div style={{
      background: "linear-gradient(135deg, #06101a 0%, #0c1c2c 50%, #06101a 100%)",
      color: "#ddd0b8",
      height: "100vh",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      gap: 16,
      fontFamily: "'DM Sans', sans-serif",
    }}>
      {/* Logo circle */}
      <div style={{
        width: 100, height: 100, borderRadius: "50%",
        background: "linear-gradient(135deg, #e65100, #a03800)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 44, boxShadow: "0 0 40px rgba(230,81,0,0.35)",
        animation: "pulse 2s ease infinite",
      }}>
        📱
      </div>

      {/* Title */}
      <h1 style={{
        fontFamily: "'Fraunces', serif", fontWeight: 900,
        fontSize: "3.2rem", margin: 0,
        background: "linear-gradient(90deg, #e65100, #ff9800)",
        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
      }}>
        TechFix
      </h1>

      <p style={{ fontSize: "1.2rem", color: "#486070", margin: 0 }}>
        {t("splash")}
      </p>

      {/* Loading bar */}
      <div style={{
        marginTop: 32, width: 200, height: 3,
        background: "#1a3050", borderRadius: 3, overflow: "hidden",
      }}>
        <div style={{
          height: "100%", borderRadius: 3,
          background: "linear-gradient(90deg, #e65100, #ff9800)",
          animation: "loadBar 2.5s ease forwards",
        }} />
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:wght@900&family=DM+Sans:wght@400&display=swap');
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.8;transform:scale(0.97)} }
        @keyframes loadBar { from{width:0%} to{width:100%} }
      `}</style>
    </div>
  );
}
