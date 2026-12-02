const router = require('express').Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const { verifyToken, isAdmin } = require('../middleware/auth');
const wrap = require('../middleware/asyncHandler');

// Admin dashboard numbers
router.get(
  '/',
  verifyToken,
  isAdmin,
  wrap(async (req, res) => {
    const [products, orders, users, pending, salesAgg, lowStock, recentOrders] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments(),
      Order.countDocuments({ status: 'pending' }),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),
      Product.find({ stock: { $lte: 5 } }).sort({ stock: 1 }).limit(5),
      Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email'),
    ]);

    res.json({
      products,
      orders,
      users,
      pending,
      sales: salesAgg[0] ? salesAgg[0].total : 0,
      lowStock,
      recentOrders,
    });
  })
);

module.exports = router;
