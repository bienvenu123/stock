const Order = require('../models/Order');
const axios = require('axios');

const STOCK_SERVICE  = process.env.STOCK_SERVICE_URL  || 'http://localhost:3003';
const PRODUCT_SERVICE = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002';

// POST /orders  — create purchase or sale order
const createOrder = async (req, res) => {
  try {
    const { type, supplierId, supplierName, customerName, items, notes } = req.body;

    if (!type || !items || items.length === 0)
      return res.status(400).json({ error: 'type and items are required' });

    // Calculate totals for each item
    const processedItems = items.map(item => ({
      ...item,
      totalPrice: item.quantity * item.unitPrice,
    }));

    const totalAmount = processedItems.reduce((sum, item) => sum + item.totalPrice, 0);

    const order = await Order.create({
      type, supplierId, supplierName, customerName,
      items: processedItems,
      totalAmount,
      notes,
      createdBy: req.user?.email || 'system',
    });

    res.status(201).json({ message: 'Order created', order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /orders  — get all orders
const getAllOrders = async (req, res) => {
  try {
    const { type, status } = req.query;
    const filter = {};
    if (type)   filter.type = type;
    if (status) filter.status = status;

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json({ count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /orders/:id
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PATCH /orders/:id/confirm  — confirm order and update stock
const confirmOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order)
      return res.status(404).json({ error: 'Order not found' });
    if (order.status !== 'PENDING')
      return res.status(400).json({ error: `Order is already ${order.status}` });

    const token = req.headers.authorization;

    // Update stock for each item
    for (const item of order.items) {
      if (order.type === 'PURCHASE') {
        // Restock — add to stock
        await axios.patch(
          `${STOCK_SERVICE}/stock/in`,
          { productId: item.productId, quantity: item.quantity, reason: `Purchase order ${order.orderNumber}` },
          { headers: { Authorization: token } }
        );
      } else if (order.type === 'SALE') {
        // Sale — remove from stock
        await axios.patch(
          `${STOCK_SERVICE}/stock/out`,
          { productId: item.productId, quantity: item.quantity, reason: `Sale order ${order.orderNumber}` },
          { headers: { Authorization: token } }
        );
      }
    }

    order.status = 'CONFIRMED';
    await order.save();

    res.json({ message: 'Order confirmed and stock updated', order });
  } catch (err) {
    // Handle insufficient stock error from stock service
    if (err.response?.data?.error) {
      return res.status(400).json({ error: err.response.data.error });
    }
    res.status(500).json({ error: err.message });
  }
};

// PATCH /orders/:id/cancel
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order)
      return res.status(404).json({ error: 'Order not found' });
    if (order.status === 'CONFIRMED')
      return res.status(400).json({ error: 'Cannot cancel a confirmed order' });

    order.status = 'CANCELLED';
    await order.save();
    res.json({ message: 'Order cancelled', order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /orders/summary  — sales and purchase totals
const getOrderSummary = async (req, res) => {
  try {
    const [purchases, sales] = await Promise.all([
      Order.aggregate([
        { $match: { type: 'PURCHASE', status: 'CONFIRMED' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: { type: 'SALE', status: 'CONFIRMED' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
      ]),
    ]);

    res.json({
      purchases: { count: purchases[0]?.count || 0, total: purchases[0]?.total || 0 },
      sales:     { count: sales[0]?.count     || 0, total: sales[0]?.total     || 0 },
      profit:    (sales[0]?.total || 0) - (purchases[0]?.total || 0),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { createOrder, getAllOrders, getOrderById, confirmOrder, cancelOrder, getOrderSummary };