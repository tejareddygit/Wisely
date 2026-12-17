import mongoose from "mongoose";

const budgetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    month: {
      type: String,
      required: true,
    },
    plannedIncome: {
      type: Number,
      required: true,
      min: 0,
    },
    need: {
      type: Number,
      default: 0,
      min: 0,
    },
    want: {
      type: Number,
      default: 0,
      min: 0,
    },
    dream: {
      type: Number,
      default: 0,
      min: 0,
    },
    emergency: {
      type: Number,
      default: 0,
      min: 0,
    },
    investment: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true },
);

budgetSchema.index({ user: 1, month: 1 }, { unique: true });

const budgetModel = mongoose.model("Budget", budgetSchema);

export default budgetModel;
