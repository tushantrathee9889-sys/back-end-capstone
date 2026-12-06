const Cart = require('../models/Cart');
const Product = require('../models/Product');

const populateCart = async (userId) => {
  let cart = await Cart.findOne({ userId }).populate({
    path: 'items.productId',
    select: 'name slug price images stock status variants',
  });
  if (!cart) {
    cart = await Cart.create({ userId, items: [] });
  }
  // Filter out deleted products cleanly
  const validItems = cart.items.filter((item) => item.productId !== null);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    await cart.save();
  }
  return cart;
};

const variantKey = (variantObj = {}) => {
  const plain = variantObj instanceof Map ? Object.fromEntries(variantObj) : variantObj || {};
  return Object.keys(plain)
    .sort()
    .map((k) => `${k}:${plain[k]}`)
    .join('|');
};

const getCart = async (req, res, next) => {
  try {
    const cart = await populateCart(req.user._id);
    res.json({ cart });
  } catch (error) {
    next(error);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1, selectedVariant = {} } = req.body;
    const qty = Math.max(1, parseInt(quantity, 10) || 1);

    const product = await Product.findById(productId);
    if (!product || product.status !== 'active') {
      return res.status(404).json({ message: 'Product not available' });
    }
    if (product.stock < qty) {
      return res.status(400).json({ message: `Only ${product.stock} item(s) available in stock` });
    }

    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      cart = await Cart.create({ userId: req.user._id, items: [] });
    }

    const incomingKey = variantKey(selectedVariant);
    const existingItem = cart.items.find(
      (item) => item.productId.toString() === productId && variantKey(item.selectedVariant) === incomingKey
    );

    if (existingItem) {
      const nextQty = existingItem.quantity + qty;
      if (nextQty > product.stock) {
        return res.status(400).json({ message: `Maximum available stock is ${product.stock}` });
      }
      existingItem.quantity = nextQty;
    } else {
      cart.items.push({ productId, quantity: qty, selectedVariant });
    }

    await cart.save();
    const updated = await populateCart(req.user._id);
    res.status(200).json({ cart: updated, message: 'Added to cart' });
  } catch (error) {
    next(error);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const qty = parseInt(quantity, 10);
    if (!qty || qty < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1' });
    }

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const item = cart.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Cart item not found' });

    const product = await Product.findById(item.productId);
    if (!product || qty > product.stock) {
      return res.status(400).json({ message: `Only ${product ? product.stock : 0} item(s) available in stock` });
    }

    item.quantity = qty;
    await cart.save();
    const updated = await populateCart(req.user._id);
    res.json({ cart: updated });
  } catch (error) {
    next(error);
  }
};

const removeCartItem = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    cart.items = cart.items.filter((item) => item._id.toString() !== req.params.itemId);
    await cart.save();
    const updated = await populateCart(req.user._id);
    res.json({ cart: updated, message: 'Item removed from cart' });
  } catch (error) {
    next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ userId: req.user._id }, { items: [] }, { upsert: true });
    res.json({ cart: { items: [] }, message: 'Cart cleared' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
