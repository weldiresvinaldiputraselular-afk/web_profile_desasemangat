// =====================================================================
// controllers/authController.js
// Login & logout admin menggunakan bcrypt + express-session
// =====================================================================

const bcrypt = require('bcrypt');
const db = require('../config/db');

exports.loginForm = (req, res) => {
  res.render('admin/login', { pageTitle: 'Login Admin', layout: false });
};

exports.loginSubmit = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      req.flash('error', 'Username dan password wajib diisi.');
      return res.redirect('/admin/login');
    }

    const [rows] = await db.query('SELECT * FROM admins WHERE username = ? LIMIT 1', [username.trim()]);
    const admin = rows[0];

    if (!admin) {
      req.flash('error', 'Username atau password salah.');
      return res.redirect('/admin/login');
    }

    const match = await bcrypt.compare(password, admin.password);
    if (!match) {
      req.flash('error', 'Username atau password salah.');
      return res.redirect('/admin/login');
    }

    // Regenerasi session untuk mencegah session fixation
    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.admin = { id: admin.id, nama: admin.nama, username: admin.username };
      req.flash('success', `Selamat datang kembali, ${admin.nama}!`);
      res.redirect('/admin/dashboard');
    });
  } catch (err) { next(err); }
};

exports.logout = (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('desa_semangat_sid');
    res.redirect('/admin/login');
  });
};
