const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const { slugify, isNonNegativeNumber } = require('../middleware/validateMiddleware');

// GET /api/products
const getProducts = async (req, res, next) => {
  try {
    const {
      search = '',
      category = '',
      minPrice,
      maxPrice,
      inStock,
      sort = 'newest',
      page = 1,
      limit = 12,
      includeInactive = 'false',
    } = req.query;

    const filter = {};
    const isAdmin = req.user?.role === 'admin';
    // Only authenticated Admins can view inactive products
    if (!(isAdmin && includeInactive === 'true')) {
      filter.status = 'active';
    }

    if (search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    if (category.trim()) {
      const catDoc = await Category.findOne({
        $or: [
          { slug: category.trim().toLowerCase() },
          ...(category.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: category }] : []),
        ],
      });
      if (catDoc) {
        filter.categoryId = catDoc._id;
      } else {
        return res.json({ products: [], page: 1, pages: 1, total: 0 });
      }
    }

    if (minPrice !== undefined && minPrice !== '' && isNonNegativeNumber(minPrice)) {
      filter.price = { ...filter.price, $gte: Number(minPrice) };
    }
    if (maxPrice !== undefined && maxPrice !== '' && isNonNegativeNumber(maxPrice)) {
      filter.price = { ...filter.price, $lte: Number(maxPrice) };
    }
    if (inStock === 'true') {
      filter.stock = { $gt: 0 };
    }

    const sortMap = {
      newest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      rating: { ratingAvg: -1, ratingCount: -1 },
    };
    const sortQuery = sortMap[sort] || sortMap.newest;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('categoryId', 'name slug')
        .sort(sortQuery)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(filter),
    ]);

    res.json({
      products,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      total,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/products/:id
const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = id.match(/^[0-9a-fA-F]{24}$/) ? { _id: id } : { slug: id };
    const product = await Product.findOne(query).populate('categoryId', 'name slug');

    if (!product || (product.status !== 'active' && req.user?.role !== 'admin')) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const reviews = await Review.find({ productId: product._id })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });

    res.json({ product, reviews });
  } catch (error) {
    next(error);
  }
};

// POST /api/products (Admin)
const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, images, categoryId, stock, variants, status } = req.body;

    if (!name || !description || price === undefined || !categoryId) {
      return res.status(400).json({ message: 'Name, description, price, and category are required' });
    }
    if (!isNonNegativeNumber(price) || !isNonNegativeNumber(stock ?? 0)) {
      return res.status(400).json({ message: 'Price and stock must be valid non-negative numbers' });
    }

    const categoryExists = await Category.findById(categoryId);
    if (!categoryExists) {
      return res.status(400).json({ message: 'Selected category does not exist' });
    }

    const cleanImages = Array.isArray(images)
      ? images.map((u) => String(u).trim()).filter(Boolean)
      : String(images || '')
          .split(',')
          .map((u) => u.trim())
          .filter(Boolean);

    if (cleanImages.length === 0) {
      return res.status(400).json({ message: 'At least one image URL is required' });
    }

    let slug = slugify(name);
    const existingSlug = await Product.findOne({ slug });
    if (existingSlug) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const product = await Product.create({
      name: name.trim(),
      slug,
      description: description.trim(),
      price: Number(price),
      images: cleanImages,
      categoryId,
      stock: Number(stock || 0),
      variants: Array.isArray(variants) ? variants : [],
      status: status === 'inactive' ? 'inactive' : 'active',
    });

    const populated = await product.populate('categoryId', 'name slug');
    res.status(201).json({ product: populated });
  } catch (error) {
    next(error);
  }
};

// PUT /api/products/:id (Admin)
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const { name, description, price, images, categoryId, stock, variants, status } = req.body;

    if (name !== undefined) product.name = name.trim();
    if (description !== undefined) product.description = description.trim();
    if (price !== undefined) {
      if (!isNonNegativeNumber(price)) {
        return res.status(400).json({ message: 'Price must be a non-negative number' });
      }
      product.price = Number(price);
    }
    if (stock !== undefined) {
      if (!isNonNegativeNumber(stock)) {
        return res.status(400).json({ message: 'Stock must be a non-negative number' });
      }
      product.stock = Number(stock);
    }
    if (categoryId !== undefined) {
      const cat = await Category.findById(categoryId);
      if (!cat) return res.status(400).json({ message: 'Invalid category' });
      product.categoryId = categoryId;
    }
    if (images !== undefined) {
      const cleanImages = Array.isArray(images)
        ? images.map((u) => String(u).trim()).filter(Boolean)
        : String(images).split(',').map((u) => u.trim()).filter(Boolean);
      if (cleanImages.length === 0) {
        return res.status(400).json({ message: 'At least one image URL is required' });
      }
      product.images = cleanImages;
    }
    if (variants !== undefined) product.variants = variants;
    if (status !== undefined && ['active', 'inactive'].includes(status)) {
      product.status = status;
    }

    await product.save();
    const populated = await product.populate('categoryId', 'name slug');
    res.json({ product: populated });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/products/:id (Admin)
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    await Review.deleteMany({ productId: product._id });
    await product.deleteOne();
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// POST /api/products/:id/reviews (Customer/Admin)
const addReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const numRating = Number(rating);

    if (!numRating || numRating < 1 || numRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }
    if (!comment || !comment.trim()) {
      return res.status(400).json({ message: 'Review comment is required' });
    }

    const product = await Product.findById(req.params.id);
    if (!product || product.status !== 'active') {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Reviews are limited to customers with a delivered order containing this product.
    const Order = require('../models/Order');
    const hasDeliveredPurchase = await Order.exists({
      userId: req.user._id,
      orderStatus: 'Delivered',
      'itemsSnapshot.productId': product._id,
    });
    if (!hasDeliveredPurchase) {
      return res.status(403).json({
        message: 'Only customers with a delivered order for this product can submit a review.',
      });
    }

    await Review.findOneAndUpdate(
      { userId: req.user._id, productId: product._id },
      { rating: numRating, comment: comment.trim() },
      { upsert: true, new: true, runValidators: true }
    );

    const reviews = await Review.find({ productId: product._id })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });
    product.ratingCount = reviews.length;
    product.ratingAvg = Number(
      (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    );
    await product.save();

    res.status(201).json({ reviews, ratingAvg: product.ratingAvg, ratingCount: product.ratingCount });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  addReview,
};
