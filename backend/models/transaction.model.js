import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["income", "expense", "transfer"],
      required: true,
    },
    amount: {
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
    toAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
    classification: {
      type: String,
      enum: ["need", "want", "dream"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: 250,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

transactionSchema.index({ user: 1, date: -1 });
transactionSchema.pre("validate", function () {
  if (this.type === "transfer") {
    if (!this.toAccount) {
      this.invalidate("toAccount", "Destination account is required");
    }

    if (this.account && this.toAccount && this.account.equals(this.toAccount)) {
      this.invalidate("toAccount", "Accounts cannot be the same");
    }

    if (this.category || this.classification) {
      this.invalidate("type", "Invalid transfer fields");
    }
  } else {
    if (!this.category) {
      this.invalidate("category", "Category is required");
    }

    if (this.toAccount) {
      this.invalidate("toAccount", "Invalid destination account");
    }

    if (this.type === "expense" && !this.classification) {
      this.invalidate("classification", "Classification is required");
    }

    if (this.type === "income" && this.classification) {
      this.invalidate("classification", "Income cannot have classification");
    }
  }
});

const transactionModel = mongoose.model("Transaction", transactionSchema);

export default transactionModel;
