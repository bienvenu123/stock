require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const productRoutes = require('./routes/productRoutes');

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Product Service: MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

app.use('/products', productRoutes);
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'product-service' }));

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`🚀 Product Service running on port ${PORT}`));