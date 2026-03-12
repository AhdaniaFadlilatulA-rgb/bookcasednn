const express = require('express');
const router = express.Router();
const pool = require('../db'); 

// GET ALL PRODUCTS
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET PRODUCT BY ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM products WHERE id_produk = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ message: "Produk tidak ketemu" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;