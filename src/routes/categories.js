const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET ALL CATEGORIES
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM categories');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST NEW CATEGORY
router.post('/', async (req, res) => {
  const { nama_kategori } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO categories (nama_kategori) VALUES ($1) RETURNING *',
      [nama_kategori]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;