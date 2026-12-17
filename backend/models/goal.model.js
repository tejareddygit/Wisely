import mongoose from "mongoose";

const goalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["dream", "emergency"],
      required: true,
    },
    targetAmount: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },
    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    targetDate: {
      type: Date,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true },
);

const goalModel = mongoose.model("Goal", goalSchema);

export default goalModel;
