const { Stock, Movement } = require('../models/Stock');

// POST /stock/add  — add new product to stock
const addStock = async (req, res) => {
  try {
    const { productId, productName, quantity, minQuantity, location } = req.body;
    if (!productId || !productName)
      return res.status(400).json({ error: 'productId and productName are required' });

    const exists = await Stock.findOne({ productId });
    if (exists)
      return res.status(409).json({ error: 'Stock entry already exists for this product' });

    const stock = await Stock.create({ productId, productName, quantity, minQuantity, location });

    // Record movement
    await Movement.create({
      productId, productName,
      type: 'IN', quantity,
      reason: 'initial stock',
    });

    res.status(201).json({ message: 'Stock added', stock });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /stock  — get all stock levels
const getAllStock = async (req, res) => {
  try {
    const stocks = await Stock.find().sort({ updatedAt: -1 });
    res.json({ count: stocks.length, stocks });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /stock/low  — get low stock alerts
const getLowStock = async (req, res) => {
  try {
    const lowStock = await Stock.find({ $expr: { $lte: ['$quantity', '$minQuantity'] } });
    res.json({ count: lowStock.length, lowStock });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /stock/:productId  — get stock for one product
const getStockByProduct = async (req, res) => {
  try {
    const stock = await Stock.findOne({ productId: req.params.productId });
    if (!stock) return res.status(404).json({ error: 'Stock not found for this product' });
    res.json(stock);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PATCH /stock/in  — add quantity (restock)
const stockIn = async (req, res) => {
  try {
    const { productId, quantity, reason } = req.body;
    if (!productId || !quantity)
      return res.status(400).json({ error: 'productId and quantity are required' });

    const stock = await Stock.findOne({ productId });
    if (!stock) return res.status(404).json({ error: 'Stock not found' });

    stock.quantity += quantity;
    stock.updatedAt = Date.now();
    await stock.save();

    await Movement.create({
      productId,
      productName: stock.productName,
      type: 'IN', quantity,
      reason: reason || 'restock',
      performedBy: req.user?.email || 'system',
    });

    res.json({ message: `Added ${quantity} units`, currentStock: stock.quantity });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PATCH /stock/out  — remove quantity (sale or usage)
const stockOut = async (req, res) => {
  try {
    const { productId, quantity, reason } = req.body;
    if (!productId || !quantity)
      return res.status(400).json({ error: 'productId and quantity are required' });

    const stock = await Stock.findOne({ productId });
    if (!stock) return res.status(404).json({ error: 'Stock not found' });

    if (stock.quantity < quantity)
      return res.status(400).json({ error: `Insufficient stock. Available: ${stock.quantity}` });

    stock.quantity -= quantity;
    stock.updatedAt = Date.now();
    await stock.save();

    await Movement.create({
      productId,
      productName: stock.productName,
      type: 'OUT', quantity,
      reason: reason || 'sale',
      performedBy: req.user?.email || 'system',
    });

    // Low stock warning
    const warning = stock.quantity <= stock.minQuantity
      ? `⚠️ Low stock warning: only ${stock.quantity} units left`
      : null;

    res.json({ message: `Removed ${quantity} units`, currentStock: stock.quantity, warning });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /stock/movements/:productId  — movement history
const getMovements = async (req, res) => {
  try {
    const movements = await Movement.find({ productId: req.params.productId })
      .sort({ createdAt: -1 });
    res.json({ count: movements.length, movements });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { addStock, getAllStock, getLowStock, getStockByProduct, stockIn, stockOut, getMovements };