// =====================================================================
// middleware/auth.js
// Middleware proteksi halaman admin (harus login untuk mengakses)
// =====================================================================

function requireLogin(req, res, next) {
  if (req.session && req.session.admin) {
    return next();
  }
  req.flash('error', 'Silakan login terlebih dahulu untuk mengakses halaman admin.');
  return res.redirect('/admin/login');
}

// Mencegah user yang sudah login mengakses halaman login lagi
function redirectIfLoggedIn(req, res, next) {
  if (req.session && req.session.admin) {
    return res.redirect('/admin/dashboard');
  }
  return next();
}

module.exports = { requireLogin, redirectIfLoggedIn };
