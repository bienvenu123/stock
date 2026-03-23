require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const stockRoutes = require('./routes/stockRoutes');

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Stock Service: MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

app.use('/stock', stockRoutes);
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'stock-service' }));

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => console.log(`🚀 Stock Service running on port ${PORT}`));