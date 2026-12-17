import transactionModel from "../models/transaction.model.js";
import accountModel from "../models/account.model.js";
import categoryModel from "../models/category.model.js";
import { transactionSchema } from "../validators/transaction.validator.js";
import { validateSavingsBalance } from "../services/transactionsBalance.service.js";
import mongoose from "mongoose";

const validateReferences = async (data, userId) => {
  const account = await accountModel.findOne({
    _id: data.account,
    user: userId,
  });

  if (!account) {
    return "Account not found";
  }

  // Savings goal accounts only support transfers
  if (account.type === "savings" && data.type !== "transfer") {
    return "Savings goal accounts only support transfers";
  }

  if (data.type === "transfer") {
    const toAccount = await accountModel.findOne({
      _id: data.toAccount,
      user: userId,
    });

    if (!toAccount) {
      return "Destination account not found";
    }
  } else {
    const category = await categoryModel.findOne({
      _id: data.category,
      user: userId,
      type: data.type,
    });

    if (!category) {
      return "Invalid category";
    }
  }

  return null;
};

export const createTransaction = async (req, res) => {
  try {
    const result = transactionSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: result.error.issues[0].message,
      });
    }

    const data = result.data;
    const userId = req.user._id;

    const error = await validateReferences(data, userId);

    if (error) {
      return res.status(400).json({ message: error });
    }

    // Validate proposed savings balances
    const balanceError = await validateSavingsBalance(userId, data);

    if (balanceError) {
      return res.status(400).json({
        message: balanceError,
      });
    }

    const transaction = await transactionModel.create({
      ...data,
      user: userId,
    });

    return res.status(201).json({
      message: "Transaction added",
      transaction,
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const getTransactions = async (req, res) => {
  try {
    const transactions = await transactionModel
      .find({
        user: req.user._id,
      })
      .populate("account", "name type")
      .populate("toAccount", "name type")
      .populate("category", "name classification")
      .sort({ date: -1, createdAt: -1 });

    return res.status(200).json({ transactions });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid transaction ID",
      });
    }

    const transaction = await transactionModel.findOne({
      _id: id,
      user: userId,
    });

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    const result = transactionSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: result.error.issues[0].message,
      });
    }

    const data = result.data;

    const error = await validateReferences(data, userId);

    if (error) {
      return res.status(400).json({ message: error });
    }

    // Reverse old transaction and simulate updated transaction
    const balanceError = await validateSavingsBalance(
      userId,
      data,
      transaction,
    );

    if (balanceError) {
      return res.status(400).json({
        message: balanceError,
      });
    }

    transaction.type = data.type;
    transaction.amount = data.amount;
    transaction.account = data.account;
    transaction.toAccount = data.toAccount;
    transaction.category = data.category;
    transaction.classification = data.classification;
    transaction.description = data.description;
    transaction.date = data.date || transaction.date;

    await transaction.save();

    return res.status(200).json({
      message: "Transaction updated",
      transaction,
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid transaction ID",
      });
    }

    const transaction = await transactionModel.findOne({
      _id: id,
      user: userId,
    });

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    // Simulate removing the existing transaction
    const balanceError = await validateSavingsBalance(
      userId,
      null,
      transaction,
    );

    if (balanceError) {
      return res.status(400).json({
        message: balanceError,
      });
    }

    await transaction.deleteOne();

    return res.status(200).json({
      message: "Transaction deleted",
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
