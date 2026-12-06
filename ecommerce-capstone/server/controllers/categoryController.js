const Category = require('../models/Category');
const Product = require('../models/Product');
const { slugify } = require('../middleware/validateMiddleware');

const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json({ categories });
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, description, image } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Category name is required' });
    }

    const slug = slugify(name);
    const exists = await Category.findOne({ $or: [{ name: name.trim() }, { slug }] });
    if (exists) {
      return res.status(409).json({ message: 'Category already exists' });
    }

    const category = await Category.create({
      name: name.trim(),
      slug,
      description: description ? String(description).trim() : '',
      image: image ? String(image).trim() : '',
    });

    res.status(201).json({ category });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { name, description, image } = req.body;
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    if (name && name.trim()) {
      category.name = name.trim();
      category.slug = slugify(name);
    }
    if (description !== undefined) category.description = String(description).trim();
    if (image !== undefined) category.image = String(image).trim();

    await category.save();
    res.json({ category });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const linkedProducts = await Product.countDocuments({ categoryId: category._id });
    if (linkedProducts > 0) {
      return res.status(400).json({
        message: `Cannot delete category with ${linkedProducts} linked product(s). Reassign or delete them first.`,
      });
    }

    await category.deleteOne();
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
