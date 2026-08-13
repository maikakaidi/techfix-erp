import mongoose from "mongoose";

const financeSchema = new mongoose.Schema({
  type: { 
    type: String, 
    enum: ["revenu", "depense"], 
    required: true 
  },
  source: { 
    type: String, 
    enum: ["Vente", "Réparation", "Décodage", "Entretien Logiciel", "Autre"], 
    required: true 
  },
  montant: { type: Number, required: true },
  devise: { type: String, default: "FCFA" },
  description: { type: String, required: true },
  date: { type: Date, default: Date.now },
   user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

export default mongoose.model("Finance", financeSchema);
