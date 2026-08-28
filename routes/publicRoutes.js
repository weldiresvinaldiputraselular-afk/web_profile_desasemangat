// =====================================================================
// routes/publicRoutes.js
// Routing seluruh halaman PUBLIC
// =====================================================================

const express = require('express');
const router = express.Router();
const publicController = require('../controllers/publicController');
const { pengaduanLimiter } = require('../middleware/rateLimiter');

router.get('/', publicController.beranda);
router.get('/profil', publicController.profil);
router.get('/pemerintahan', publicController.pemerintahan);
router.get('/data-desa', publicController.dataDesa);

router.get('/berita', publicController.beritaList);
router.get('/berita/:slug', publicController.beritaDetail);

router.get('/potensi', publicController.potensi);
router.get('/umkm', publicController.umkm);
router.get('/wisata', publicController.wisata);
router.get('/galeri', publicController.galeri);

router.get('/informasi-publik', publicController.informasiPublik);
router.get('/pelayanan', publicController.pelayanan);

router.get('/pengaduan', publicController.pengaduanForm);
router.post('/pengaduan', pengaduanLimiter, publicController.pengaduanSubmit);

router.get('/kontak', publicController.kontak);

router.get('/sitemap.xml', publicController.sitemap);

module.exports = router;
