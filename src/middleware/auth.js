// Authentication middleware
const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        error: 'Access denied. No token provided.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    req.user = decoded;
    next();
    
  } catch (error) {
    res.status(401).json({
      error: 'Invalid token.'
    });
  }
};

// Admin middleware - requires authentication first
const admin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      error: 'Access denied. Authentication required.'
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      error: 'Access denied. Admin rights required.'
    });
  }

  next();
};

// Legacy export for backward compatibility
const authMiddleware = protect;

module.exports = {
  protect,
  admin,
  authMiddleware
};

// For backward compatibility, also export protect as default
module.exports.default = protect;
