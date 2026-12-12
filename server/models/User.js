import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-z0-9_]+$/,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    passwordHash: { type: String, required: true, select: false },
    department: { type: String, required: true, trim: true, maxlength: 80 },
    year: { type: String, required: true, trim: true },
    college: { type: String, required: true, trim: true, maxlength: 120 },
    bio: { type: String, default: "", maxlength: 250 },
    dob: { type: String, default: "" },
    gender: { type: String, default: "Prefer not to say" },
    location: { type: String, default: "" },
    github: { type: String, default: "" },
    instagram: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    interests: { type: [String], default: [] },
    discoverable: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.model("User", userSchema);
