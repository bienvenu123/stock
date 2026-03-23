const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const {
  createOrder, getAllOrders, getOrderById,
  confirmOrder, cancelOrder, getOrderSummary,
} = require('../controllers/orderController');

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

router.get('/',               protect, getAllOrders);
router.get('/summary',        protect, adminOnly, getOrderSummary);
router.get('/:id',            protect, getOrderById);
router.post('/',              protect, adminOnly, createOrder);
router.patch('/:id/confirm',  protect, adminOnly, confirmOrder);
router.patch('/:id/cancel',   protect, adminOnly, cancelOrder);

module.exports = router;