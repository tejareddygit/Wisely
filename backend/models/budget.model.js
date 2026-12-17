import mongoose from "mongoose";

const amountValidator = {
  validator: Number.isSafeInteger,
  message: "Amount must be a safe integer in paise",
};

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
      match: /^\d{4}-(0[1-9]|1[0-2])$/,
    },
    plannedIncome: {
      type: Number,
      required: true,
      min: 0,
      validate: amountValidator,
    },
    need: {
      type: Number,
      default: 0,
      min: 0,
      validate: amountValidator,
    },
    want: {
      type: Number,
      default: 0,
      min: 0,
      validate: amountValidator,
    },
    dream: {
      type: Number,
      default: 0,
      min: 0,
      validate: amountValidator,
    },
    emergency: {
      type: Number,
      default: 0,
      min: 0,
      validate: amountValidator,
    },
    investment: {
      type: Number,
      default: 0,
      min: 0,
      validate: amountValidator,
    },
  },
  { timestamps: true },
);

budgetSchema.index({ user: 1, month: 1 }, { unique: true });

const budgetModel = mongoose.model("Budget", budgetSchema);

export default budgetModel;
