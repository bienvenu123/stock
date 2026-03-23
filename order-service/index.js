require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const orderRoutes = require('./routes/orderRoutes');

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Order Service: MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

app.use('/orders', orderRoutes);
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'order-service' }));

const PORT = process.env.PORT || 3005;
app.listen(PORT, () => console.log(`🚀 Order Service running on port ${PORT}`));