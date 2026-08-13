import mongoose from "mongoose";

const accessoireSchema = new mongoose.Schema({
  marque: { type: String, required: true },
  nom: { type: String, required: true },
  prix: { type: Number, required: true },
  devise: { type: String, default: "FCFA" },
  categorie: { type: String },
  stock: { type: Number, default: 0 },
  date: { type: Date, default: Date.now },   // ← Ajouté
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

export default mongoose.model("Accessoire", accessoireSchema);
