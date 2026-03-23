require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const supplierRoutes = require('./routes/supplierRoutes');

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Supplier Service: MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

app.use('/suppliers', supplierRoutes);
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'supplier-service' }));

const PORT = process.env.PORT || 3004;
app.listen(PORT, () => console.log(`🚀 Supplier Service running on port ${PORT}`));