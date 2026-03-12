const bcrypt = require('bcrypt');
const express = require("express");
const pool = require('./db');
const cors = require("cors");
const authRoutes = require("../routes/auth");
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/auth", authRoutes);

app.get("/", (req, res) => {
    res.send("Server Node.js berjalan lancar!");
});

// --- ROUTE PRODUK & KATEGORI ---

// 1. Ambil semua produk
app.get('/api/products', async (req, res) => {
  try {
    const result = await pool.query('SELECT id_produk, judul, harga, image, penulis, penerbit, deskripsi, stok FROM products ORDER BY id_produk ASC');
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// 2. Tambah produk baru
app.post('/api/products', async (req, res) => {
    const { judul, harga, stok, image, penulis, penerbit, id_kategori } = req.body; 
    try {
        await pool.query(
            `INSERT INTO products (judul, harga, stok, image, penulis, penerbit, id_kategori) 
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [judul, harga, stok, image, penulis, penerbit, id_kategori]
        );
        res.status(201).json({ message: "Buku berhasil ditambah! 📚" });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Gagal simpan: " + err.message });
    }
});

app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
        
        if (result.rows.length > 0) {
            const user = result.rows[0];
            
            const isHashed = user.password.startsWith('$2b$');
            
            let isMatch = false;
            if (isHashed) {
                isMatch = await bcrypt.compare(password, user.password);
            } else {
                isMatch = (password === user.password);
            }

            if (isMatch) {
                res.json({ 
                    message: "Login Berhasil!", 
                    id_user: user.id_user,
                    role: user.role, 
                    username: user.username,
                    token: "asdf..."
                });
            } else {
                res.status(401).json({ error: "Password salah!" });
            }
        } else {
            res.status(404).json({ error: "User tidak ditemukan!" });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Simpan User Baru
app.post('/api/users', async (req, res) => {
    const { username, password, role, nama_lengkap } = req.body;
    try {
        // HASH PASSWORD DULU SEBELUM SIMPAN!
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const result = await pool.query(
            'INSERT INTO users (username, password, role, nama_lengkap, status) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [username, hashedPassword, role, nama_lengkap, 'Aktif']
        );
        res.status(201).json({ message: "User berhasil ditambah!", user: result.rows[0] });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Gagal simpan user" });
    }
});

// 3. Hapus produk dengan proteksi Transaksi
app.delete('/api/products/:id', async (req, res) => {
    const { id } = req.params;
    try {
        // jika buku sudah ada di transaksi pelanggan
        const checkItem = await pool.query('SELECT * FROM transaction_items WHERE id_produk = $1', [id]);
        if (checkItem.rows.length > 0) {
            return res.status(400).json({ error: "Buku tidak bisa dihapus karena sudah ada di riwayat transaksi!" });
        }
        await pool.query('DELETE FROM favorites WHERE id_produk = $1', [id]);
        await pool.query('DELETE FROM products WHERE id_produk = $1', [id]);
        res.json({ message: "Berhasil dihapus! ✨" });
    } catch (err) {
        res.status(500).json({ error: "Gagal menghapus: " + err.message });
    }
});

// --- ROUTE TRANSAKSI & PENGURANGAN STOK ---

app.post('/api/buy', async (req, res) => {
    const { items, total_harga, id_user } = req.body; 
    try {
        await pool.query('BEGIN');

        // 1. Buat Header Transaksi
        const trans = await pool.query(
            'INSERT INTO transactions (id_user, total_harga, status_pembayaran) VALUES ($1, $2, $3) RETURNING id_transaction',
            [id_user || 1, total_harga, 'Selesai']
        );
        const transId = trans.rows[0].id_transaction;

        // 2. Loop setiap item untuk update stok dan simpan detail
        for (let item of items) {
            const resStock = await pool.query(
                'UPDATE products SET stok = stok - $1 WHERE id_produk = $2 AND stok >= $1 RETURNING stok',
                [item.jumlah, item.id_produk]
            );

            if (resStock.rowCount === 0) {
                throw new Error(`Stok buku ${item.judul} tidak mencukupi!`);
            }

            // Simpan ke detail transaksi
            await pool.query(
                'INSERT INTO transaction_items (id_transaction, id_produk, jumlah, subtotal) VALUES ($1, $2, $3, $4)',
                [transId, item.id_produk, item.jumlah, item.subtotal]
            );
        }

        await pool.query('COMMIT');
        res.json({ message: "Checkout Berhasil!", id_transaction: transId });
    } catch (err) {
        await pool.query('ROLLBACK');
        res.status(500).json({ error: err.message });
    }
});

// Update Status Aktif/Nonaktif User
app.put('/api/users/status/:id', async (req, res) => {
    const { id } = req.params;
    const { currentStatus } = req.body;
    const newStatus = currentStatus === 'Aktif' ? 'Nonaktif' : 'Aktif';
    try {
        await pool.query('UPDATE users SET status = $1 WHERE id_user = $2', [newStatus, id]);
        res.json({ message: "Status diperbarui", status: newStatus });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.put('/api/products/:id', async (req, res) => {
    const { id } = req.params;
    const { judul, penulis, penerbit, harga, stok, image, id_kategori } = req.body;
    
    try {
        await pool.query(
            `UPDATE products 
             SET judul=$1, penulis=$2, penerbit=$3, harga=$4, stok=$5, image=$6, id_kategori=$7 
             WHERE id_produk=$8`, 
            [judul, penulis, penerbit, harga, stok, image, id_kategori, id]
        );
        res.json({ message: "Berhasil update data buku!" });
    } catch (err) {
        console.error("ERROR DB:", err.message);
        res.status(500).json({ error: "Gagal update: " + err.message });
    }
});

app.get('/api/users', async (req, res) => {
    try {
        const result = await pool.query('SELECT id_user, username, role, status FROM users ORDER BY id_user ASC');
        res.json(result.rows);
    } catch (err) { res.status(500).send('Error ambil user'); }
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server jalan di http://localhost:5000`);
});