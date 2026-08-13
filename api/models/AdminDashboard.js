import mongoose from "mongoose";

const adminDashboardSchema = new mongoose.Schema({
  totalBoutiques: { type: Number, default: 0 },
  totalVentes: { type: Number, default: 0 },
  totalReparations: { type: Number, default: 0 },
  totalRevenus: { type: Number, default: 0 },
  totalDepenses: { type: Number, default: 0 },
  dateDerniereMiseAJour: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model("AdminDashboard", adminDashboardSchema);
