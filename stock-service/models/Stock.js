const mongoose = require('mongoose');

const stockSchema = new mongoose.Schema({
  productId:   { type: mongoose.Schema.Types.ObjectId, required: true, unique: true },
  productName: { type: String, required: true },
  quantity:    { type: Number, required: true, default: 0, min: 0 },
  minQuantity: { type: Number, default: 10 }, // low stock alert threshold
  location:    { type: String, default: 'Main Warehouse' },
  updatedAt:   { type: Date, default: Date.now },
});

// Movement history schema (tracks every stock change)
const movementSchema = new mongoose.Schema({
  productId:   { type: mongoose.Schema.Types.ObjectId, required: true },
  productName: { type: String, required: true },
  type:        { type: String, enum: ['IN', 'OUT', 'ADJUSTMENT'], required: true },
  quantity:    { type: Number, required: true },
  reason:      { type: String, default: '' }, // e.g. "restock", "sale", "damaged"
  performedBy: { type: String, default: 'system' },
  createdAt:   { type: Date, default: Date.now },
});

const Stock    = mongoose.model('Stock', stockSchema);
const Movement = mongoose.model('Movement', movementSchema);

module.exports = { Stock, Movement };