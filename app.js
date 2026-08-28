// =====================================================================
// app.js
// Entry point aplikasi Website Desa Semangat
// Node.js + Express.js + EJS + MySQL/MariaDB
// Kompatibel dengan Rumahweb cPanel Node.js App (CommonJS)
// =====================================================================

require('dotenv').config();

const express = require('express');
const path = require('path');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const flash = require('connect-flash');
const helmet = require('helmet');
const methodOverride = require('method-override');

const dbPool = require('./config/db');
const publicRoutes = require('./routes/publicRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { generalLimiter } = require('./middleware/rateLimiter');

// ---------------------------------------------------------------------
// Session store: memakai tabel `sessions` di MySQL/MariaDB agar sesi
// login admin tetap tersimpan meskipun aplikasi Node.js di-restart
// oleh Passenger (kondisi umum pada shared hosting seperti Rumahweb).
// Tabel dibuat otomatis oleh express-mysql-session saat pertama jalan.
// ---------------------------------------------------------------------
const sessionStore = new MySQLStore({
  createDatabaseTable: true,
  schema: {
    tableName: 'sessions',
    columnNames: {
      session_id: 'session_id',
      expires: 'expires',
      data: 'data'
    }
  }
}, dbPool);

sessionStore.on('error', function (error) {
  console.error('[SESSION STORE] Error:', error.message);
});

const app = express();

// ---------------------------------------------------------------------
// Keamanan dasar dengan helmet
// ---------------------------------------------------------------------
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net', 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'https://cdn.jsdelivr.net'],
        scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net', 'https://unpkg.com'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://*.tile.openstreetmap.org', 'https://unpkg.com'],
        connectSrc: ["'self'"]
      }
    },
    crossOriginEmbedderPolicy: false
  })
);

app.set('trust proxy', 1);
app.use(generalLimiter);

// ---------------------------------------------------------------------
// View engine EJS
// ---------------------------------------------------------------------
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ---------------------------------------------------------------------
// Body parser & method override (untuk form PUT/DELETE via _method)
// ---------------------------------------------------------------------
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));

// ---------------------------------------------------------------------
// Static files
// ---------------------------------------------------------------------
app.use(express.static(path.join(__dirname, 'public')));

// ---------------------------------------------------------------------
// Session & Flash message
// ---------------------------------------------------------------------
app.use(
  session({
    name: 'desa_semangat_sid',
    secret: process.env.SESSION_SECRET || 'ganti_secret_ini_di_env',
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 4 // 4 jam
    }
  })
);
app.use(flash());

// ---------------------------------------------------------------------
// Variabel global untuk semua view (EJS)
// ---------------------------------------------------------------------
const publicController = require('./controllers/publicController');
app.use(async (req, res, next) => {
  try {
    res.locals.currentAdmin = req.session.admin || null;
    res.locals.successMsg = req.flash('success');
    res.locals.errorMsg = req.flash('error');
    res.locals.currentPath = req.path;
    res.locals.canonicalUrl = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
    const { pengaturan, kontak, pengumuman } = await publicController.getGlobalData();
    res.locals.site = pengaturan;
    res.locals.kontakGlobal = kontak;
    res.locals.pengumumanGlobal = pengumuman;
    next();
  } catch (err) {
    next(err);
  }
});

// ---------------------------------------------------------------------
// ROUTES
// ---------------------------------------------------------------------
app.use('/admin', adminRoutes);
app.use('/', publicRoutes);

// ---------------------------------------------------------------------
// 404 Handler
// ---------------------------------------------------------------------
app.use((req, res) => {
  res.status(404).render('errors/404', { pageTitle: 'Halaman Tidak Ditemukan' });
});

// ---------------------------------------------------------------------
// Error Handler (termasuk error upload dari multer)
// ---------------------------------------------------------------------
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);

  if (err.message && (err.message.includes('diizinkan') || err.message.includes('File too large'))) {
    req.flash('error', err.message.includes('File too large') ? 'Ukuran file terlalu besar.' : err.message);
    return res.redirect('back');
  }

  res.status(500).render('errors/500', {
    pageTitle: 'Terjadi Kesalahan',
    error: process.env.NODE_ENV === 'production' ? null : err
  });
});

// ---------------------------------------------------------------------
// START SERVER
// ---------------------------------------------------------------------
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(` Website Desa Semangat berjalan di port ${PORT}`);
  console.log(` Mode: ${process.env.NODE_ENV || 'development'}`);
  console.log(`=================================================`);
});

module.exports = app;
