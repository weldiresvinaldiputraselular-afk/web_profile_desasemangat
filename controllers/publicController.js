// =====================================================================
// controllers/publicController.js
// Logika untuk seluruh halaman PUBLIC (Beranda, Profil, Berita, dst.)
// =====================================================================

const db = require('../config/db');

// Ambil data pengaturan_website & kontak_desa (dipakai di semua halaman lewat res.locals)
async function getGlobalData() {
  const [[pengaturan]] = await db.query('SELECT * FROM pengaturan_website ORDER BY id DESC LIMIT 1');
  const [[kontak]] = await db.query('SELECT * FROM kontak_desa ORDER BY id DESC LIMIT 1');
  const [pengumuman] = await db.query(
    "SELECT * FROM pengumuman WHERE status = 'Aktif' ORDER BY urutan ASC, id DESC"
  );
  return { pengaturan: pengaturan || {}, kontak: kontak || {}, pengumuman };
}

exports.getGlobalData = getGlobalData;

// ------------------------- BERANDA -------------------------
exports.beranda = async (req, res, next) => {
  try {
    const [[profil]] = await db.query('SELECT * FROM profil_desa ORDER BY id DESC LIMIT 1');
    const [[pendudukTerbaru]] = await db.query('SELECT * FROM penduduk ORDER BY tahun DESC LIMIT 1');
    const [slider] = await db.query("SELECT * FROM slider_beranda WHERE status = 'Aktif' ORDER BY urutan ASC, id ASC");
    const [berita] = await db.query('SELECT * FROM berita ORDER BY tanggal DESC, id DESC LIMIT 3');
    const [potensi] = await db.query('SELECT * FROM potensi_desa ORDER BY id DESC LIMIT 3');
    const [umkm] = await db.query('SELECT * FROM umkm ORDER BY id DESC LIMIT 3');
    const [wisata] = await db.query('SELECT * FROM wisata ORDER BY id DESC LIMIT 3');
    const [galeri] = await db.query('SELECT * FROM galeri ORDER BY id DESC LIMIT 6');
    const [layanan] = await db.query('SELECT * FROM layanan_desa ORDER BY id ASC LIMIT 4');
    const [[jumlahUmkm]] = await db.query('SELECT COUNT(*) AS total FROM umkm');
    const [[jumlahWisata]] = await db.query('SELECT COUNT(*) AS total FROM wisata');
    const [[jumlahBerita]] = await db.query('SELECT COUNT(*) AS total FROM berita');

    res.render('public/beranda', {
      pageTitle: 'Beranda',
      profil: profil || {},
      penduduk: pendudukTerbaru || {},
      slider,
      berita,
      potensi,
      umkm,
      wisata,
      galeri,
      layanan,
      stats: {
        penduduk: (pendudukTerbaru && pendudukTerbaru.jumlah_total) || 0,
        umkm: jumlahUmkm.total,
        wisata: jumlahWisata.total,
        berita: jumlahBerita.total
      }
    });
  } catch (err) { next(err); }
};

// ------------------------- PROFIL DESA -------------------------
exports.profil = async (req, res, next) => {
  try {
    const [[profil]] = await db.query('SELECT * FROM profil_desa ORDER BY id DESC LIMIT 1');
    res.render('public/profil', { pageTitle: 'Profil Desa', profil: profil || {} });
  } catch (err) { next(err); }
};

// ------------------------- PEMERINTAHAN DESA -------------------------
exports.pemerintahan = async (req, res, next) => {
  try {
    const [perangkat] = await db.query('SELECT * FROM perangkat_desa ORDER BY urutan ASC, id ASC');
    res.render('public/pemerintahan', { pageTitle: 'Pemerintahan Desa', perangkat });
  } catch (err) { next(err); }
};

// ------------------------- DATA DESA -------------------------
exports.dataDesa = async (req, res, next) => {
  try {
    const [penduduk] = await db.query('SELECT * FROM penduduk ORDER BY tahun ASC');
    const [apbdesa] = await db.query('SELECT * FROM apb_desa ORDER BY tahun DESC, id ASC');
    // Kelompokkan APB Desa per tahun
    const apbPerTahun = {};
    apbdesa.forEach((row) => {
      if (!apbPerTahun[row.tahun]) apbPerTahun[row.tahun] = [];
      apbPerTahun[row.tahun].push(row);
    });
    res.render('public/data-desa', { pageTitle: 'Data Desa', penduduk, apbPerTahun });
  } catch (err) { next(err); }
};

// ------------------------- BERITA -------------------------
exports.beritaList = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = 9;
    const offset = (page - 1) * limit;
    const [berita] = await db.query('SELECT * FROM berita ORDER BY tanggal DESC, id DESC LIMIT ? OFFSET ?', [limit, offset]);
    const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM berita');
    const totalPages = Math.max(Math.ceil(total / limit), 1);
    res.render('public/berita-list', { pageTitle: 'Berita Desa', berita, page, totalPages });
  } catch (err) { next(err); }
};

exports.beritaDetail = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const [[berita]] = await db.query('SELECT * FROM berita WHERE slug = ?', [slug]);
    if (!berita) {
      return res.status(404).render('errors/404', { pageTitle: 'Berita Tidak Ditemukan' });
    }
    await db.query('UPDATE berita SET dilihat = dilihat + 1 WHERE id = ?', [berita.id]);
    const [beritaLain] = await db.query('SELECT * FROM berita WHERE id != ? ORDER BY tanggal DESC LIMIT 4', [berita.id]);
    res.render('public/berita-detail', { pageTitle: berita.judul, berita, beritaLain });
  } catch (err) { next(err); }
};

// ------------------------- POTENSI DESA -------------------------
exports.potensi = async (req, res, next) => {
  try {
    const [potensi] = await db.query('SELECT * FROM potensi_desa ORDER BY id DESC');
    res.render('public/potensi', { pageTitle: 'Potensi Desa', potensi });
  } catch (err) { next(err); }
};

// ------------------------- UMKM -------------------------
exports.umkm = async (req, res, next) => {
  try {
    const [umkm] = await db.query('SELECT * FROM umkm ORDER BY id DESC');
    res.render('public/umkm', { pageTitle: 'UMKM Desa', umkm });
  } catch (err) { next(err); }
};

// ------------------------- WISATA -------------------------
exports.wisata = async (req, res, next) => {
  try {
    const [wisata] = await db.query('SELECT * FROM wisata ORDER BY id DESC');
    res.render('public/wisata', { pageTitle: 'Wisata Desa', wisata });
  } catch (err) { next(err); }
};

// ------------------------- GALERI -------------------------
exports.galeri = async (req, res, next) => {
  try {
    const [galeri] = await db.query('SELECT * FROM galeri ORDER BY id DESC');
    res.render('public/galeri', { pageTitle: 'Galeri Desa', galeri });
  } catch (err) { next(err); }
};

// ------------------------- INFORMASI PUBLIK -------------------------
exports.informasiPublik = async (req, res, next) => {
  try {
    const [dokumen] = await db.query('SELECT * FROM dokumen_publik ORDER BY id DESC');
    const [apbdesa] = await db.query('SELECT * FROM apb_desa ORDER BY tahun DESC, id ASC');
    const apbPerTahun = {};
    apbdesa.forEach((row) => {
      if (!apbPerTahun[row.tahun]) apbPerTahun[row.tahun] = [];
      apbPerTahun[row.tahun].push(row);
    });
    res.render('public/informasi-publik', { pageTitle: 'Informasi Publik', dokumen, apbPerTahun });
  } catch (err) { next(err); }
};

// ------------------------- PELAYANAN -------------------------
exports.pelayanan = async (req, res, next) => {
  try {
    const [layanan] = await db.query('SELECT * FROM layanan_desa ORDER BY id ASC');
    res.render('public/pelayanan', { pageTitle: 'Pelayanan Desa', layanan });
  } catch (err) { next(err); }
};

// ------------------------- PENGADUAN MASYARAKAT -------------------------
exports.pengaduanForm = (req, res) => {
  res.render('public/pengaduan', { pageTitle: 'Pengaduan Masyarakat' });
};

exports.pengaduanSubmit = async (req, res, next) => {
  try {
    const { nama_pelapor, email, no_hp, kategori, isi_pengaduan } = req.body;

    if (!nama_pelapor || !nama_pelapor.trim() || !isi_pengaduan || !isi_pengaduan.trim()) {
      req.flash('error', 'Nama dan isi pengaduan wajib diisi.');
      return res.redirect('/pengaduan');
    }
    if (nama_pelapor.length > 100 || isi_pengaduan.length > 3000) {
      req.flash('error', 'Panjang data melebihi batas maksimal.');
      return res.redirect('/pengaduan');
    }

    await db.query(
      'INSERT INTO pengaduan (nama_pelapor, email, no_hp, kategori, isi_pengaduan, status) VALUES (?,?,?,?,?,?)',
      [nama_pelapor.trim(), (email || '').trim(), (no_hp || '').trim(), (kategori || 'Umum').trim(), isi_pengaduan.trim(), 'Baru']
    );

    req.flash('success', 'Pengaduan Anda berhasil dikirim. Terima kasih atas partisipasi Anda.');
    res.redirect('/pengaduan');
  } catch (err) { next(err); }
};

// ------------------------- KONTAK -------------------------
exports.kontak = async (req, res, next) => {
  try {
    const [[kontak]] = await db.query('SELECT * FROM kontak_desa ORDER BY id DESC LIMIT 1');
    res.render('public/kontak', { pageTitle: 'Kontak Kami', kontak: kontak || {} });
  } catch (err) { next(err); }
};

// =====================================================================
// SITEMAP.XML — dibuat dinamis agar selalu berisi berita terbaru,
// digunakan oleh Google Search Console untuk membantu proses indexing.
// =====================================================================
exports.sitemap = async (req, res, next) => {
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const staticPaths = [
      '/', '/profil', '/pemerintahan', '/data-desa', '/berita',
      '/potensi', '/umkm', '/wisata', '/galeri',
      '/informasi-publik', '/pelayanan', '/pengaduan', '/kontak'
    ];
    const [beritaRows] = await db.query(
      'SELECT slug, created_at, tanggal FROM berita ORDER BY tanggal DESC'
    );

    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
    staticPaths.forEach((p) => {
      xml += `  <url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq><priority>${p === '/' ? '1.0' : '0.7'}</priority></url>\n`;
    });
    beritaRows.forEach((b) => {
      const lastmod = new Date(b.created_at || b.tanggal).toISOString().split('T')[0];
      xml += `  <url><loc>${baseUrl}/berita/${b.slug}</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>\n`;
    });
    xml += '</urlset>';

    res.header('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err) { next(err); }
};
