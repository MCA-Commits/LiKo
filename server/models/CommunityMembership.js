import mongoose from "mongoose";

const communityMembershipSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    communityId: { type: String, required: true, trim: true, lowercase: true, maxlength: 60 },
    communityName: { type: String, required: true, trim: true, maxlength: 120 },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    department: { type: String, required: true, trim: true, maxlength: 80 },
    year: { type: String, required: true, trim: true, maxlength: 40 },
    course: { type: String, required: true, trim: true, maxlength: 100 },
    age: { type: Number, required: true, min: 13, max: 100 },
    reason: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true },
);

communityMembershipSchema.index({ user: 1, communityId: 1 }, { unique: true });

export default mongoose.model("CommunityMembership", communityMembershipSchema);
