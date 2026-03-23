const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  productId:   { type: mongoose.Schema.Types.ObjectId, required: true },
  productName: { type: String, required: true },
  quantity:    { type: Number, required: true, min: 1 },
  unitPrice:   { type: Number, required: true },
  totalPrice:  { type: Number, required: true },
});

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true },
  type:        { type: String, enum: ['PURCHASE', 'SALE'], required: true },
  // PURCHASE = restock from supplier, SALE = selling to customer
  supplierId:  { type: mongoose.Schema.Types.ObjectId, default: null },
  supplierName:{ type: String, default: '' },
  customerName:{ type: String, default: '' },
  items:       [orderItemSchema],
  totalAmount: { type: Number, required: true },
  status:      { type: String, enum: ['PENDING', 'CONFIRMED', 'CANCELLED'], default: 'PENDING' },
  notes:       { type: String, default: '' },
  createdBy:   { type: String, default: '' },
  createdAt:   { type: Date, default: Date.now },
});

// Auto generate order number before saving
orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const count = await mongoose.model('Order').countDocuments();
    const prefix = this.type === 'PURCHASE' ? 'PO' : 'SO';
    this.orderNumber = `${prefix}-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);