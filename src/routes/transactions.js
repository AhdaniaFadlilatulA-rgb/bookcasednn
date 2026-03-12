const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET ALL TRANSACTIONS
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT t.*, u.username 
            FROM transactions t 
            JOIN users u ON t.id_user = u.id_user
        `);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST NEW TRANSACTION
router.post('/', async (req, res) => {
    const { id_user, total_harga } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO transactions (id_user, total_harga, status_pembayaran) VALUES ($1, $2, $3) RETURNING *',
            [id_user, total_harga, 'pending']
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;