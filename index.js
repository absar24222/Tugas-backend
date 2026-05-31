const express = require('express');
const mysql = require('mysql2');

const app = express();
const PORT = 3000;

// Middleware untuk membaca JSON dari request body
app.use(express.json());

// Konfigurasi Koneksi Database MySQL
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',      // Sesuaikan dengan user MySQL Anda
    password: '',      // Sesuaikan dengan password MySQL Anda
    database: 'toko_api'
});

// Cek Koneksi Database
db.connect((err) => {
    if (err) {
        console.error('Gagal terkoneksi ke database MySQL:', err.message);
        return;
    }
    console.log('Berhasil terkoneksi ke database MySQL.');
});

// ==================== ENDPOINT REST API ====================

// 1. GET /api/products : Menampilkan semua produk
app.get('/api/products', (req, res) => {
    const query = 'SELECT * FROM products';
    db.query(query, (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Terjadi kesalahan pada server', error: err });
        }
        res.status(200).json({ message: 'Berhasil mengambil data produk', data: results });
    });
});

// 2. POST /api/products : Menambah produk baru
app.post('/api/products', (req, res) => {
    const { name, price, stock, category } = req.body;

    // Validasi input sederhana
    if (!name || !price || !stock || !category) {
        return res.status(400).json({ message: 'Semua data (name, price, stock, category) wajib diisi!' });
    }

    const query = 'INSERT INTO products (name, price, stock, category) VALUES (?, ?, ?, ?)';
    db.query(query, [name, price, stock, category], (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Gagal menambahkan produk', error: err });
        }
        res.status(201).json({
            message: 'Produk berhasil ditambahkan',
            data: { id: results.insertId, name, price, stock, category }
        });
    });
});

// 3. PUT /api/products/:id : Mengupdate data produk (Harga/Stok) berdasarkan ID
app.put('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const { price, stock } = req.body;

    // Sesuai instruksi soal: mengupdate data produk (Harga/Stok)
    if (price === undefined || stock === undefined) {
        return res.status(400).json({ message: 'Harga (price) dan Stok (stock) wajib diisi untuk update' });
    }

    const query = 'UPDATE products SET price = ?, stock = ? WHERE id = ?';
    db.query(query, [price, stock, id], (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Gagal mengupdate produk', error: err });
        }
        
        if (results.affectedRows === 0) {
            return res.status(404).json({ message: `Produk dengan ID ${id} tidak ditemukan` });
        }

        res.status(200).json({ message: `Produk dengan ID ${id} berhasil diupdate` });
    });
});

// 4. DELETE /api/products/:id : Menghapus produk berdasarkan ID
app.delete('/api/products/:id', (req, res) => {
    const { id } = req.params;

    const query = 'DELETE FROM products WHERE id = ?';
    db.query(query, [id], (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Gagal menghapus produk', error: err });
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({ message: `Produk dengan ID ${id} tidak ditemukan` });
        }

        res.status(200).json({ message: `Produk dengan ID ${id} berhasil dihapus` });
    });
});

// Jalankan Server
app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});