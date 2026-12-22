import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
      maxlength: 254,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    password: { type: String, required: true, select: false },
    profilePic: { type: String, default: "", maxlength: 500 },
    isAdmin: { type: Boolean, default: false },
    version: { type: Number, default: 0 },
  },
  { timestamps: true },
);
export default mongoose.model("User", schema);
