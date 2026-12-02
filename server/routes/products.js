const router = require('express').Router();
const Product = require('../models/Product');
const { verifyToken, isAdmin } = require('../middleware/auth');
const wrap = require('../middleware/asyncHandler');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Only the fields we allow to be written
const clean = (b) => ({
  name: b.name,
  price: Number(b.price),
  stock: Number(b.stock ?? 0),
  image: (b.image && String(b.image).trim()) || 'placeholder.svg',
  description: b.description || '',
  categories: Array.isArray(b.categories) ? b.categories : [],
});

// READ (public) - GET /api/products?category=Deals&q=tee&sort=low|high|newest
router.get(
  '/',
  wrap(async (req, res) => {
    const { category, q, sort } = req.query;
    const filter = {};
    if (category && category !== 'All') filter.categories = String(category);
    if (q) filter.name = { $regex: escapeRegex(String(q)), $options: 'i' };

    const sorts = { low: { price: 1 }, high: { price: -1 }, newest: { createdAt: -1 } };
    const products = await Product.find(filter).sort(sorts[sort] || { createdAt: 1, _id: 1 });
    res.json(products);
  })
);

// READ one (public)
router.get(
  '/:id',
  wrap(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  })
);

// CREATE (admin)
router.post(
  '/',
  verifyToken,
  isAdmin,
  wrap(async (req, res) => {
    const product = await Product.create(clean(req.body));
    res.status(201).json(product);
  })
);

// UPDATE (admin)
router.put(
  '/:id',
  verifyToken,
  isAdmin,
  wrap(async (req, res) => {
    const product = await Product.findByIdAndUpdate(req.params.id, clean(req.body), {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  })
);

// DELETE (admin)
router.delete(
  '/:id',
  verifyToken,
  isAdmin,
  wrap(async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  })
);

module.exports = router;
