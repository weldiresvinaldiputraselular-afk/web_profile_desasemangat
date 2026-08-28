// =====================================================================
// config/db.js
// Konfigurasi koneksi database MySQL/MariaDB menggunakan mysql2 (Promise)
// =====================================================================

const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'desa_semangat',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true
});

// Uji koneksi saat aplikasi pertama kali start
(async () => {
  try {
    const conn = await pool.getConnection();
    console.log('[DATABASE] Koneksi ke MySQL/MariaDB berhasil.');
    conn.release();
  } catch (err) {
    console.error('[DATABASE] Gagal terhubung ke database:', err.message);
    console.error('[DATABASE] Pastikan MySQL/MariaDB sudah berjalan dan konfigurasi .env sudah benar.');
  }
})();

module.exports = pool;
