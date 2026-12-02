const router = require('express').Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { verifyToken, isAdmin } = require('../middleware/auth');
const wrap = require('../middleware/asyncHandler');

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

// CREATE (logged-in customer) - price and stock are always taken from the database
router.post(
  '/',
  verifyToken,
  wrap(async (req, res) => {
    const { items, shipping } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }
    if (!shipping || !shipping.fullName || !shipping.phone || !shipping.address) {
      return res.status(400).json({ message: 'Please complete your shipping details' });
    }

    // 1) validate every line
    const lines = [];
    for (const it of items) {
      const qty = parseInt(it.qty, 10);
      if (!(qty > 0)) return res.status(400).json({ message: 'Invalid quantity' });

      const p = await Product.findById(it.productId);
      if (!p) return res.status(400).json({ message: 'A product in your cart no longer exists' });
      if (p.stock < qty) {
        return res.status(400).json({ message: `Not enough stock for ${p.name} (only ${p.stock} left)` });
      }
      lines.push({ product: p._id, name: p.name, price: p.price, image: p.image, qty });
    }

    // 2) reserve stock (undo if one line fails)
    const reserved = [];
    for (const l of lines) {
      const r = await Product.updateOne({ _id: l.product, stock: { $gte: l.qty } }, { $inc: { stock: -l.qty } });
      if (r.modifiedCount !== 1) {
        for (const x of reserved) await Product.updateOne({ _id: x.product }, { $inc: { stock: x.qty } });
        return res.status(400).json({ message: `Not enough stock for ${l.name}` });
      }
      reserved.push(l);
    }

    // 3) save the order
    const total = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
    const order = await Order.create({
      user: req.user._id,
      items: lines,
      total,
      shipping: {
        fullName: String(shipping.fullName).trim(),
        phone: String(shipping.phone).trim(),
        address: String(shipping.address).trim(),
      },
    });
    res.status(201).json(order);
  })
);

// READ - my orders (customer)
router.get(
  '/mine',
  verifyToken,
  wrap(async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  })
);

// READ - all orders (admin)
router.get(
  '/',
  verifyToken,
  isAdmin,
  wrap(async (req, res) => {
    const orders = await Order.find().sort({ createdAt: -1 }).populate('user', 'name email');
    res.json(orders);
  })
);

// UPDATE status (admin). Cancelling an order returns the items to stock.
router.put(
  '/:id/status',
  verifyToken,
  isAdmin,
  wrap(async (req, res) => {
    const { status } = req.body;
    if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status' });

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.status === 'cancelled' && status !== 'cancelled') {
      return res.status(400).json({ message: 'A cancelled order cannot be changed' });
    }

    if (order.status !== 'cancelled' && status === 'cancelled') {
      for (const it of order.items) {
        await Product.updateOne({ _id: it.product }, { $inc: { stock: it.qty } });
      }
    }

    order.status = status;
    await order.save();
    await order.populate('user', 'name email');
    res.json(order);
  })
);

// DELETE (admin)
router.delete(
  '/:id',
  verifyToken,
  isAdmin,
  wrap(async (req, res) => {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ message: 'Order deleted' });
  })
);

module.exports = router;
