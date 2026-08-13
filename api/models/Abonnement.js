import mongoose from "mongoose";

const abonnementSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  dateDebut: { type: Date, default: Date.now },
  dateExpiration: { type: Date, required: true }, // 1 an après dateDebut
  actif: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("Abonnement", abonnementSchema);
