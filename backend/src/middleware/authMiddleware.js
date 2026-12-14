const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Protect private routes by verifying the Bearer JWT and attaching req.user.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const err = new Error('Authentication required. No token provided.');
      err.statusCode = 401;
      return next(err);
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      const err = new Error('JWT_SECRET is not configured on the server.');
      err.statusCode = 500;
      return next(err);
    }

    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      const err = new Error('User belonging to this token no longer exists.');
      err.statusCode = 401;
      return next(err);
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = { protect };
