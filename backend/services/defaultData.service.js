import accountModel from "../models/account.model.js";
import categoryModel from "../models/category.model.js";

export const createDefaultData = async (userId, session) => {
  await accountModel.create(
    [
      {
        user: userId,
        name: "Cash",
        type: "cash",
        openingBalance: 0,
      },
    ],
    { session },
  );

  const categories = [
    { name: "Salary", type: "income" },
    { name: "Stipend", type: "income" },
    { name: "Freelancing", type: "income" },
    { name: "Other Income", type: "income" },

    { name: "Groceries", classification: "need" },
    { name: "Rent", classification: "need" },
    { name: "Education", classification: "need" },
    { name: "Healthcare", classification: "need" },
    { name: "Transport", classification: "need" },
    { name: "Bills", classification: "need" },

    { name: "Entertainment", classification: "want" },
    { name: "Shopping", classification: "want" },
    { name: "Dining Out", classification: "want" },
    { name: "Subscriptions", classification: "want" },

    { name: "Dream Purchase", classification: "dream" },
  ];

  await categoryModel.insertMany(
    categories.map((category) => ({
      ...category,
      user: userId,
      type: category.type || "expense",
    })),
    { session },
  );
};
