const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');

// Middleware: verify JWT
const protect = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Middleware: admin only
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin')
    return res.status(403).json({ error: 'Admin access required' });
  next();
};

router.get('/',      protect, getAllProducts);
router.get('/:id',   protect, getProductById);
router.post('/',     protect, adminOnly, createProduct);
router.put('/:id',   protect, adminOnly, updateProduct);
router.delete('/:id',protect, adminOnly, deleteProduct);

module.exports = router;