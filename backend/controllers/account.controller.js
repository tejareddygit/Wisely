import accountModel from "../models/account.model.js";
import { getAccountBalances } from "../services/balance.service.js";

import { accountSchema } from "../validators/finance.validator.js";

export const createAccount = async (req, res) => {
  try {
    const result = accountSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: result.error.issues[0].message,
      });
    }

    const account = await accountModel.create({
      ...result.data,
      user: req.user._id,
    });

    return res.status(201).json({
      message: "Account created",
      account,
    });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const getAccounts = async (req, res) => {
  try {
    const accounts = await getAccountBalances(req.user._id);

    return res.status(200).json({ accounts });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
