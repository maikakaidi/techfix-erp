import mongoose from "mongoose";

const schema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true
  },
  nomBoutique: String,
  logo: String,
  password: String
}, { timestamps: true });

export default mongoose.model("BoutiqueSettings", schema);
