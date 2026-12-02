const router = require('express').Router();
const User = require('../models/User');
const { verifyToken, isAdmin } = require('../middleware/auth');
const wrap = require('../middleware/asyncHandler');

router.use(verifyToken, isAdmin); // everything here is admin-only

// READ
router.get(
  '/',
  wrap(async (req, res) => {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  })
);

// UPDATE role
router.put(
  '/:id/role',
  wrap(async (req, res) => {
    const { role } = req.body;
    if (!['customer', 'admin'].includes(role)) return res.status(400).json({ message: 'Invalid role' });
    if (String(req.user._id) === req.params.id) {
      return res.status(400).json({ message: "You can't change your own role" });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    const { password, ...safe } = user.toObject(); // never send the password hash
    res.json(safe);
  })
);

// DELETE
router.delete(
  '/:id',
  wrap(async (req, res) => {
    if (String(req.user._id) === req.params.id) {
      return res.status(400).json({ message: "You can't delete your own account" });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  })
);

module.exports = router;
