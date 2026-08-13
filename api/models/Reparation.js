// models/Reparation.js
import mongoose from "mongoose";

const reparationSchema = new mongoose.Schema(
{
  marque: { type: String, required: true },
  modele: { type: String, required: true },
  nomClient: { type: String, required: true },
  numeroClient: { type: String, required: true },
  panne: { type: String, required: true },

  dateEntree: { type: Date, default: Date.now },
  dateSortie: { type: Date },

  prixReparation: { type: Number, required: true },
  devise: { type: String, default: "FCFA" },

  statut: {
    type: String,
    enum: ["En cours", "Sortie", "Payé"],
    default: "En cours"
  },

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  }
},
{ timestamps: true }
);

export default mongoose.model("Reparation", reparationSchema);
