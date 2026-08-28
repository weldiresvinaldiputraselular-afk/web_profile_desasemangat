// =====================================================================
// middleware/rateLimiter.js
// Pembatasan jumlah request untuk mencegah brute-force & spam
// =====================================================================

const rateLimit = require('express-rate-limit');

// Rate limit khusus halaman login admin (mencegah brute force password)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 10,
  message: 'Terlalu banyak percobaan login. Silakan coba lagi dalam 15 menit.',
  standardHeaders: true,
  legacyHeaders: false,
  handler: function (req, res) {
    req.flash('error', 'Terlalu banyak percobaan login. Silakan coba lagi dalam 15 menit.');
    res.redirect('/admin/login');
  }
});

// Rate limit untuk form pengaduan publik (mencegah spam pengaduan)
const pengaduanLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 jam
  max: 5,
  message: 'Anda telah mencapai batas maksimal pengiriman pengaduan. Silakan coba lagi nanti.',
  standardHeaders: true,
  legacyHeaders: false,
  handler: function (req, res) {
    req.flash('error', 'Anda telah mencapai batas maksimal pengiriman pengaduan (5x/jam). Silakan coba lagi nanti.');
    res.redirect('/pengaduan');
  }
});

// Rate limit umum untuk seluruh aplikasi
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = { loginLimiter, pengaduanLimiter, generalLimiter };
