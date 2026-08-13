import React from "react";
import { useTranslation } from "react-i18next";

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
  };

  return (
    <div style={{ marginBottom: "20px" }}>
      <button
        onClick={() => changeLanguage("fr")}
        style={{
          margin: "0 5px",
          padding: "5px 10px",
          backgroundColor: i18n.language === "fr" ? "#001f3f" : "white",
          color: i18n.language === "fr" ? "white" : "#001f3f",
          borderRadius: "5px",
          border: "none",
          cursor: "pointer"
        }}
      >
        Français
      </button>

      <button
        onClick={() => changeLanguage("en")}
        style={{
          margin: "0 5px",
          padding: "5px 10px",
          backgroundColor: i18n.language === "en" ? "#001f3f" : "white",
          color: i18n.language === "en" ? "white" : "#001f3f",
          borderRadius: "5px",
          border: "none",
          cursor: "pointer"
        }}
      >
        English
      </button>

      <button
        onClick={() => changeLanguage("ar")}
        style={{
          margin: "0 5px",
          padding: "5px 10px",
          backgroundColor: i18n.language === "ar" ? "#001f3f" : "white",
          color: i18n.language === "ar" ? "white" : "#001f3f",
          borderRadius: "5px",
          border: "none",
          cursor: "pointer"
        }}
      >
        العربية
      </button>
    </div>
  );
}
