const router = require('express').Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Order = require('../models/Order');
const { sign } = require('../config/jwt');
const { verifyToken } = require('../middleware/auth');
const wrap = require('../middleware/asyncHandler');

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

// POST /api/auth/register  -> always creates a "customer" (admin is made via seed or by an admin)
router.post(
  '/register',
  wrap(async (req, res) => {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }
    if (await User.findOne({ email })) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
    res.status(201).json({ token: sign(user._id), user: publicUser(user) });
  })
);

// POST /api/auth/login
router.post(
  '/login',
  wrap(async (req, res) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Wrong email or password' });
    }
    res.json({ token: sign(user._id), user: publicUser(user) });
  })
);

// GET /api/auth/me
router.get('/me', verifyToken, (req, res) => res.json(publicUser(req.user)));

// UPDATE own account details
router.put(
  '/me',
  verifyToken,
  wrap(async (req, res) => {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const currentPassword = typeof req.body.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body.newPassword === 'string' ? req.body.newPassword : '';

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required' });
    }
    if ((currentPassword && !newPassword) || (!currentPassword && newPassword)) {
      return res.status(400).json({ message: 'Enter both your current and new password to change your password' });
    }
    if (newPassword && newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }
    if (await User.findOne({ email, _id: { $ne: req.user._id } })) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'Account not found' });

    if (newPassword) {
      if (!(await bcrypt.compare(currentPassword, user.password))) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
      user.password = await bcrypt.hash(newPassword, 10);
    }

    user.name = name;
    user.email = email;
    await user.save();
    res.json(publicUser(user));
  })
);

// DELETE own account and its order history
router.delete(
  '/me',
  verifyToken,
  wrap(async (req, res) => {
    if (req.user.role === 'admin' && await User.countDocuments({ role: 'admin' }) === 1) {
      return res.status(400).json({ message: 'The last admin account cannot be deleted' });
    }

    await Order.deleteMany({ user: req.user._id });
    await User.findByIdAndDelete(req.user._id);
    res.json({ message: 'Account and order history deleted' });
  })
);

module.exports = router;
