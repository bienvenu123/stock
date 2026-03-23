const Supplier = require('../models/Supplier');

// POST /suppliers
const createSupplier = async (req, res) => {
  try {
    const { name, email, phone, address, company, products } = req.body;
    if (!name || !email)
      return res.status(400).json({ error: 'name and email are required' });

    const exists = await Supplier.findOne({ email });
    if (exists)
      return res.status(409).json({ error: 'Supplier email already exists' });

    const supplier = await Supplier.create({ name, email, phone, address, company, products });
    res.status(201).json({ message: 'Supplier created', supplier });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /suppliers
const getAllSuppliers = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) filter.name = { $regex: search, $options: 'i' };

    const suppliers = await Supplier.find(filter).sort({ createdAt: -1 });
    res.json({ count: suppliers.length, suppliers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /suppliers/:id
const getSupplierById = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) return res.status(404).json({ error: 'Supplier not found' });
    res.json(supplier);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /suppliers/:id
const updateSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!supplier) return res.status(404).json({ error: 'Supplier not found' });
    res.json({ message: 'Supplier updated', supplier });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /suppliers/:id
const deleteSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findByIdAndDelete(req.params.id);
    if (!supplier) return res.status(404).json({ error: 'Supplier not found' });
    res.json({ message: 'Supplier deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PATCH /suppliers/:id/products  — assign products to supplier
const assignProducts = async (req, res) => {
  try {
    const { productIds } = req.body;
    if (!productIds || !Array.isArray(productIds))
      return res.status(400).json({ error: 'productIds must be an array' });

    const supplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { products: { $each: productIds } } },
      { new: true }
    );
    if (!supplier) return res.status(404).json({ error: 'Supplier not found' });
    res.json({ message: 'Products assigned', supplier });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createSupplier, getAllSuppliers, getSupplierById,
  updateSupplier, deleteSupplier, assignProducts,
};