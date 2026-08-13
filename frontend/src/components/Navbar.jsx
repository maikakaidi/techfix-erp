import React from "react";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Navbar() {
  return (
    <nav style={{ backgroundColor: "#001f3f", padding: "10px", color: "white" }}>
      <h2 style={{ display: "inline-block", marginRight: "20px" }}>TechFix</h2>
      <LanguageSwitcher />
    </nav>
  );
}
