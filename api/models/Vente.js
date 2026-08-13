import mongoose from "mongoose";

const venteSchema = new mongoose.Schema({
  produitType: { type: String, enum: ["modele", "accessoire"], required: true },
  produitId: { type: mongoose.Schema.Types.ObjectId, required: true },
  marque: { type: String, required: true },
  nom: { type: String, required: true },           // nom du produit
  quantite: { type: Number, default: 1 },
  prixTotal: { type: Number, required: true },
  devise: { type: String, default: "FCFA" },
  date: { type: Date, default: Date.now },
   user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

export default mongoose.model("Vente", venteSchema);
