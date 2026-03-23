require('dotenv').config();
const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

const SERVICES = {
  auth:      process.env.AUTH_SERVICE_URL      || 'http://localhost:3001',
  products:  process.env.PRODUCT_SERVICE_URL   || 'http://localhost:3002',
  stock:     process.env.STOCK_SERVICE_URL      || 'http://localhost:3003',
  suppliers: process.env.SUPPLIER_SERVICE_URL  || 'http://localhost:3004',
  orders:    process.env.ORDER_SERVICE_URL      || 'http://localhost:3005',
};

async function forward(req, res, serviceUrl) {
  try {
    const url = `${serviceUrl}${req.originalUrl}`;
    console.log(`[Gateway] ${req.method} ${url}`);

    const result = await axios({
      method: req.method,
      url: url,
      data: req.body,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': req.headers.authorization || '',
      },
    });

    return res.status(result.status).json(result.data);
  } catch (err) {
    if (err.response) {
      return res.status(err.response.status).json(err.response.data);
    }
    return res.status(502).json({
      error: 'Service unavailable',
      details: err.message,
    });
  }
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
app.get('/auth/profile',  function(req, res) { forward(req, res, SERVICES.auth); });
app.get('/auth/users',    function(req, res) { forward(req, res, SERVICES.auth); });
app.post('/auth/register',function(req, res) { forward(req, res, SERVICES.auth); });
app.post('/auth/login',   function(req, res) { forward(req, res, SERVICES.auth); });

// ─── Products ─────────────────────────────────────────────────────────────────
app.get('/products',      function(req, res) { forward(req, res, SERVICES.products); });
app.get('/products/:id',  function(req, res) { forward(req, res, SERVICES.products); });
app.post('/products',     function(req, res) { forward(req, res, SERVICES.products); });
app.put('/products/:id',  function(req, res) { forward(req, res, SERVICES.products); });
app.delete('/products/:id',function(req, res){ forward(req, res, SERVICES.products); });

// ─── Stock ────────────────────────────────────────────────────────────────────
app.get('/stock',                    function(req, res) { forward(req, res, SERVICES.stock); });
app.get('/stock/low',                function(req, res) { forward(req, res, SERVICES.stock); });
app.get('/stock/:productId',         function(req, res) { forward(req, res, SERVICES.stock); });
app.get('/stock/movements/:id',      function(req, res) { forward(req, res, SERVICES.stock); });
app.post('/stock/add',               function(req, res) { forward(req, res, SERVICES.stock); });
app.patch('/stock/in',               function(req, res) { forward(req, res, SERVICES.stock); });
app.patch('/stock/out',              function(req, res) { forward(req, res, SERVICES.stock); });

// ─── Suppliers ────────────────────────────────────────────────────────────────
app.get('/suppliers',                function(req, res) { forward(req, res, SERVICES.suppliers); });
app.get('/suppliers/:id',            function(req, res) { forward(req, res, SERVICES.suppliers); });
app.post('/suppliers',               function(req, res) { forward(req, res, SERVICES.suppliers); });
app.put('/suppliers/:id',            function(req, res) { forward(req, res, SERVICES.suppliers); });
app.delete('/suppliers/:id',         function(req, res) { forward(req, res, SERVICES.suppliers); });
app.patch('/suppliers/:id/products', function(req, res) { forward(req, res, SERVICES.suppliers); });

// ─── Orders ───────────────────────────────────────────────────────────────────
app.get('/orders',                   function(req, res) { forward(req, res, SERVICES.orders); });
app.get('/orders/summary',           function(req, res) { forward(req, res, SERVICES.orders); });
app.get('/orders/:id',               function(req, res) { forward(req, res, SERVICES.orders); });
app.post('/orders',                  function(req, res) { forward(req, res, SERVICES.orders); });
app.patch('/orders/:id/confirm',     function(req, res) { forward(req, res, SERVICES.orders); });
app.patch('/orders/:id/cancel',      function(req, res) { forward(req, res, SERVICES.orders); });

// ─── Health ───────────────────────────────────────────────────────────────────
app.get('/health', function(req, res) {
  res.json({ status: 'ok', services: SERVICES });
});

// ─── 404 ──────────────────────────────────────────────────────────────────────
app.use(function(req, res) {
  res.status(404).json({ error: `Route ${req.originalUrl} not found` });
});

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, function() {
  console.log('\n🌐 API Gateway running on port ' + PORT);
  console.log('   /auth       → ' + SERVICES.auth);
  console.log('   /products   → ' + SERVICES.products);
  console.log('   /stock      → ' + SERVICES.stock);
  console.log('   /suppliers  → ' + SERVICES.suppliers);
  console.log('   /orders     → ' + SERVICES.orders + '\n');
});