const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');

// --- LOGIN ---
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        // 1. Cari user di database
        const user = await pool.query("SELECT * FROM users WHERE username = $1", [username]);
        
        if (user.rows.length === 0) {
            return res.status(400).json({ message: "User tidak ditemukan" });
        }

        const validPass = await bcrypt.compare(password, user.rows[0].password);
        if (!validPass) {
            return res.status(400).json({ message: "Password salah!" });
        }

        // 2. Buat Token JWT
        const token = jwt.sign(
            { id: user.rows[0].id_user }, 
            "SECRET_KEY", 
            { expiresIn: '3d' }
        );

        // 3. KIRIM RESPONSE
        res.json({ 
            token: token, 
            message: "Login berhasil!",
            user: {
                username: user.rows[0].username,
                role: user.rows[0].role 
            }
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: err.message });
    }
});

// REGISTER
router.post('/register', async (req, res) => {
    const { username, password, nama_lengkap } = req.body;
    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        const newUser = await pool.query(
            "INSERT INTO users (username, password, nama_lengkap, role, status) VALUES ($1, $2, $3, $4, $5) RETURNING *",
            [username, hashedPassword, nama_lengkap, 'admin', true]
        );
        res.status(201).json({ message: "User berhasil terdaftar!", user: newUser.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;