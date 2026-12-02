const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'budolz-dev-secret-change-me';
if (!process.env.JWT_SECRET) {
  console.warn('! JWT_SECRET is not set - using a default dev secret. Set it in server/.env before deploying.');
}

exports.sign = (id) => jwt.sign({ id }, SECRET, { expiresIn: '7d' });
exports.verify = (token) => jwt.verify(token, SECRET);
