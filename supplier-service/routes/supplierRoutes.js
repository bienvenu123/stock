const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const {
  createSupplier, getAllSuppliers, getSupplierById,
  updateSupplier, deleteSupplier, assignProducts,
} = require('../controllers/supplierController');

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

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin')
    return res.status(403).json({ error: 'Admin access required' });
  next();
};

router.get('/',                     protect, getAllSuppliers);
router.get('/:id',                  protect, getSupplierById);
router.post('/',                    protect, adminOnly, createSupplier);
router.put('/:id',                  protect, adminOnly, updateSupplier);
router.delete('/:id',               protect, adminOnly, deleteSupplier);
router.patch('/:id/products',       protect, adminOnly, assignProducts);

module.exports = router;