import { useState } from "react";

export function useTranslation() {
  const [lang, setLang] = useState("fr"); // langue par défaut

  const t = (fr, en, ar) => {
    if (lang === "fr") return fr;
    if (lang === "en") return en;
    if (lang === "ar") return ar;
    return fr; // fallback
  };

  return { t, lang, setLang };
}
