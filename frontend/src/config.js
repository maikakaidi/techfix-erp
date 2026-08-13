// Configuration de l'API
// En production le frontend est servi par l'API (même origine) → base vide.
// Pour une origine différente, définir REACT_APP_API_BASE_URL.
export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "";
