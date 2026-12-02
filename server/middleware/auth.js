const User = require('../models/User');
const { verify } = require('../config/jwt');

// 1) Must be logged in (valid token)
exports.verifyToken = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Please sign in first' });

  try {
    const { id } = verify(token);
    const user = await User.findById(id).select('-password');
    if (!user) return res.status(401).json({ message: 'Account not found' });
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Session expired, please sign in again' });
  }
};

// 2) Must be an admin (use AFTER verifyToken)
exports.isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  res.status(403).json({ message: 'Admin access only' });
};
