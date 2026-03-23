const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const {
  addStock, getAllStock, getLowStock,
  getStockByProduct, stockIn, stockOut, getMovements,
} = require('../controllers/stockController');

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

router.get('/',                       protect, getAllStock);
router.get('/low',                    protect, getLowStock);
router.get('/:productId',             protect, getStockByProduct);
router.get('/movements/:productId',   protect, getMovements);
router.post('/add',                   protect, adminOnly, addStock);
router.patch('/in',                   protect, adminOnly, stockIn);
router.patch('/out',                  protect, stockOut);

module.exports = router;