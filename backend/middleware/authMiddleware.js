const jwt = require('jsonwebtoken');
const { db } = require('../config/database');
const { AppError } = require('../utils/helpers');

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    return next(new AppError('Authentication required. Please sign in.', 401));
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return next(new AppError('Server authentication is not configured.', 500));
    }

    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
    const user = db
      .prepare('SELECT id, name, email, user_mode, created_at FROM users WHERE id = ?')
      .get(decoded.userId);

    if (!user) {
      return next(new AppError('Invalid or expired session.', 401));
    }

    req.user = user;
    return next();
  } catch {
    return next(new AppError('Invalid or expired authentication token.', 401));
  }
}

module.exports = { authenticate };
