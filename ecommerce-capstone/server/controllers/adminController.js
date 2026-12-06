const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Category = require('../models/Category');

// GET /api/admin/stats
const getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, totalProducts, totalCategories, orders, lowStockProducts] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments(),
      Category.countDocuments(),
      Order.find().populate('userId', 'name email').sort({ createdAt: -1 }),
      Product.find({ stock: { $lte: 5 } }).populate('categoryId', 'name').sort({ stock: 1 }).limit(8),
    ]);

    const nonCancelledOrders = orders.filter((o) => o.orderStatus !== 'Cancelled');
    const totalRevenue = Number(
      nonCancelledOrders.reduce((sum, o) => sum + (o.totals?.grandTotal || 0), 0).toFixed(2)
    );

    const statusCounts = {
      Placed: 0,
      Confirmed: 0,
      Shipped: 0,
      Delivered: 0,
      Cancelled: 0,
    };
    orders.forEach((o) => {
      if (statusCounts[o.orderStatus] !== undefined) {
        statusCounts[o.orderStatus] += 1;
      }
    });

    res.json({
      stats: {
        totalRevenue,
        totalOrders: orders.length,
        totalCustomers: totalUsers,
        totalProducts,
        totalCategories,
        statusCounts,
      },
      lowStockProducts,
      recentOrders: orders.slice(0, 6),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
