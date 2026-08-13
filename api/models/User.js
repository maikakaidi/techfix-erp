import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: true
  },

  telephone: {
    type: String,
    required: true,
    unique: true
  },

  motDePasse: {
    type: String,
    required: true
  },

  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user"
  },

  abonnementActif: {
    type: Boolean,
    default: false
  },

  essaiDebut: {
    type: Date,
    default: Date.now
  }

}, { timestamps: true });

export default mongoose.model("User", UserSchema);
