const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  email:       { type: String, required: true, unique: true, lowercase: true },
  phone:       { type: String, default: '' },
  address:     { type: String, default: '' },
  company:     { type: String, default: '' },
  products:    [{ type: mongoose.Schema.Types.ObjectId }], // product IDs they supply
  status:      { type: String, enum: ['active', 'inactive'], default: 'active' },
  createdAt:   { type: Date, default: Date.now },
});

module.exports = mongoose.model('Supplier', supplierSchema);