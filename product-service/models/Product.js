const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  category:    { type: String, required: true },
  price:       { type: Number, required: true, min: 0 },
  unit:        { type: String, default: 'pcs' }, // pcs, kg, litre, box
  createdAt:   { type: Date, default: Date.now },
});

module.exports = mongoose.model('Product', productSchema);