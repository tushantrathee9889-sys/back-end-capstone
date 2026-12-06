const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');

const getWishlist = async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ userId: req.user._id }).populate({
      path: 'productIds',
      populate: { path: 'categoryId', select: 'name slug' },
    });
    if (!wishlist) {
      wishlist = await Wishlist.create({ userId: req.user._id, productIds: [] });
    }
    res.json({ products: wishlist.productIds.filter(Boolean) });
  } catch (error) {
    next(error);
  }
};

const toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    let wishlist = await Wishlist.findOne({ userId: req.user._id });
    if (!wishlist) {
      wishlist = await Wishlist.create({ userId: req.user._id, productIds: [] });
    }

    const exists = wishlist.productIds.some((id) => id.toString() === productId);
    if (exists) {
      wishlist.productIds = wishlist.productIds.filter((id) => id.toString() !== productId);
    } else {
      wishlist.productIds.push(productId);
    }

    await wishlist.save();
    await wishlist.populate({
      path: 'productIds',
      populate: { path: 'categoryId', select: 'name slug' },
    });

    res.json({
      added: !exists,
      products: wishlist.productIds.filter(Boolean),
      message: exists ? 'Removed from wishlist' : 'Saved to wishlist',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getWishlist, toggleWishlist };
