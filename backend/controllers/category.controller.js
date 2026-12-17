import categoryModel from "../models/category.model.js";
import { categorySchema } from "../validators/finance.validator.js";

export const createCategory = async (req, res) => {
  try {
    const result = categorySchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: result.error.issues[0].message,
      });
    }

    const category = await categoryModel.create({
      ...result.data,
      user: req.user._id,
    });

    return res.status(201).json({
      message: "Category created",
      category,
    });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const getCategories = async (req, res) => {
  try {
    const categories = await categoryModel.find({
      user: req.user._id,
    });

    return res.status(200).json({ categories });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
