import mongoose from "mongoose";

const adminSettingsSchema = new mongoose.Schema({
  messagePromotion: { type: String }, // message global envoyé à toutes les boutiques
  datePublication: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model("AdminSettings", adminSettingsSchema);
