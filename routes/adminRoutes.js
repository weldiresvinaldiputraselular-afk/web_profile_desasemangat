// =====================================================================
// routes/adminRoutes.js
// Routing seluruh halaman ADMIN: login, dashboard, CRUD generik,
// pengaturan singleton, dan ganti password.
// =====================================================================

const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const adminController = require('../controllers/adminController');
const entities = require('../models/entities');
const { requireLogin, redirectIfLoggedIn } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/rateLimiter');
const { uploadAny } = require('../middleware/upload');

// ---------------------------------------------------------------------
// Middleware kecil: menentukan folder upload sesuai entitas sebelum
// multer (uploadAny) memproses file yang dikirim dari form.
// ---------------------------------------------------------------------
function setUploadFolder(req, res, next) {
  const entity = entities[req.params.entity];
  if (entity) {
    const fileField = entity.fields.find((f) => f.type === 'image' || f.type === 'pdf');
    req.uploadFolder = fileField ? fileField.folder : 'lainnya';
  }
  next();
}

// ------------------------- AUTH -------------------------
router.get('/login', redirectIfLoggedIn, authController.loginForm);
router.post('/login', redirectIfLoggedIn, loginLimiter, authController.loginSubmit);
router.get('/logout', authController.logout);

// Mulai dari sini, semua route WAJIB login
router.use(requireLogin);

// ------------------------- DASHBOARD -------------------------
router.get('/dashboard', adminController.dashboard);
router.get('/', (req, res) => res.redirect('/admin/dashboard'));

// ------------------------- PENGATURAN SINGLETON -------------------------
router.get('/pengaturan', adminController.pengaturanForm);
router.post('/pengaturan', (req, res, next) => { req.uploadFolder = 'profil'; next(); }, uploadAny, adminController.pengaturanSubmit);

router.get('/profil-desa', adminController.profilDesaForm);
router.post('/profil-desa', (req, res, next) => { req.uploadFolder = 'profil'; next(); }, uploadAny, adminController.profilDesaSubmit);

router.get('/kontak', adminController.kontakForm);
router.post('/kontak', adminController.kontakSubmit);

// ------------------------- GANTI PASSWORD -------------------------
router.get('/ganti-password', adminController.gantiPasswordForm);
router.post('/ganti-password', adminController.gantiPasswordSubmit);

// ------------------------- CRUD GENERIK -------------------------
router.get('/:entity', adminController.list);
router.get('/:entity/create', adminController.createForm);
router.post('/:entity/create', setUploadFolder, uploadAny, adminController.createSubmit);
router.get('/:entity/edit/:id', adminController.editForm);
router.post('/:entity/edit/:id', setUploadFolder, uploadAny, adminController.editSubmit);
router.post('/:entity/delete/:id', adminController.deleteItem);

module.exports = router;
