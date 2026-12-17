import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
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
      enum: ["income", "expense"],
      required: true,
    },
    classification: {
      type: String,
      enum: ["need", "want", "dream"],
      required: function () {
        return this.type === "expense";
      },
    },
  },
  { timestamps: true },
);

categorySchema.pre("validate", function () {
  if (this.type === "income" && this.classification) {
    this.invalidate("classification", "Income cannot have classification");
  }
});

const categoryModel = mongoose.model("Category", categorySchema);

export default categoryModel;
