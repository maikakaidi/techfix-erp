import mongoose from "mongoose";

const entretienSchema = new mongoose.Schema({
  marque: { type: String, required: true },
  modele: { type: String, required: true },
  nomClient: { type: String, required: true },
  numeroClient: { type: String, required: true },
  typeService: { type: String, required: true },
  prix: { type: Number, required: true },
  devise: { type: String, default: "FCFA" },
  statut: { 
    type: String, 
    enum: ["En cours", "Payé"], 
    default: "En cours" 
  },
  date: { type: Date, default: Date.now },
   user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

export default mongoose.model("EntretienLogiciel", entretienSchema);
