const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;
const host = process.env.DB_HOST || 'localhost';

// --- MIDDLEWARE ---
const categoriesRoutes = require('./routes/categories');
const productRoutes = require('./routes/product');
const authRoutes = require('./routes/auth');
const transactionRoutes = require('./routes/transactions'); 

app.use('/categories', categoriesRoutes);
app.use('/products', productRoutes);
app.use('/auth', authRoutes);
app.use('/transactions', transactionRoutes);

app.get('/', (req, res) => {
  res.json({ message: "Selamat datang di API Toko Buku Online Dania!" });
});

  app.listen(port, () => {
  console.log(`Server listening on http://localhost:3000`);
});
