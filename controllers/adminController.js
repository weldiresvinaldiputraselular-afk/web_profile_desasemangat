// =====================================================================
// controllers/adminController.js
// Dashboard admin + CRUD generik untuk seluruh entitas yang didefinisikan
// di models/entities.js, ditambah pengelolaan data singleton
// (profil_desa, kontak_desa, pengaturan_website) dan ganti password.
// =====================================================================

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const db = require('../config/db');
const entities = require('../models/entities');

const UPLOAD_ROOT = path.join(__dirname, '..', 'public', 'uploads');

// ---------------------------------------------------------------------
// Helper: buat slug dari string (dipakai untuk berita)
// ---------------------------------------------------------------------
function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .substring(0, 200);
}

async function generateUniqueSlug(table, baseText, excludeId) {
  let base = slugify(baseText) || 'item';
  let slug = base;
  let counter = 1;
  while (true) {
    let query = `SELECT id FROM ${table} WHERE slug = ?`;
    const params = [slug];
    if (excludeId) {
      query += ' AND id != ?';
      params.push(excludeId);
    }
    const [rows] = await db.query(query, params);
    if (rows.length === 0) break;
    counter += 1;
    slug = `${base}-${counter}`;
  }
  return slug;
}

// Hapus file fisik dari folder uploads (dipakai saat update/hapus data)
function deleteUploadedFile(folder, filename) {
  if (!filename) return;
  const filePath = path.join(UPLOAD_ROOT, folder, filename);
  fs.unlink(filePath, (err) => {
    if (err && err.code !== 'ENOENT') {
      console.error('[UPLOAD] Gagal menghapus file lama:', filePath, err.message);
    }
  });
}

function getEntityOr404(req, res) {
  const key = req.params.entity;
  const entity = entities[key];
  if (!entity) {
    res.status(404).render('errors/404', { pageTitle: 'Halaman Tidak Ditemukan', layout: false });
    return null;
  }
  return entity;
}

// ---------------------------------------------------------------------
// DASHBOARD
// ---------------------------------------------------------------------
exports.dashboard = async (req, res, next) => {
  try {
    const counts = {};
    const tables = {
      berita: 'berita',
      umkm: 'umkm',
      wisata: 'wisata',
      potensi: 'potensi_desa',
      galeri: 'galeri',
      dokumen: 'dokumen_publik',
      perangkat: 'perangkat_desa',
      layanan: 'layanan_desa'
    };
    for (const [key, table] of Object.entries(tables)) {
      const [[row]] = await db.query(`SELECT COUNT(*) AS total FROM ${table}`);
      counts[key] = row.total;
    }
    const [[pengaduanBaru]] = await db.query("SELECT COUNT(*) AS total FROM pengaduan WHERE status = 'Baru'");
    const [[pengaduanTotal]] = await db.query('SELECT COUNT(*) AS total FROM pengaduan');
    const [pengaduanTerbaru] = await db.query('SELECT * FROM pengaduan ORDER BY tanggal DESC LIMIT 5');
    const [beritaTerbaru] = await db.query('SELECT * FROM berita ORDER BY tanggal DESC LIMIT 5');
    const [[penduduk]] = await db.query('SELECT * FROM penduduk ORDER BY tahun DESC LIMIT 1');

    res.render('admin/dashboard', {
      pageTitle: 'Dashboard',
      counts,
      pengaduanBaru: pengaduanBaru.total,
      pengaduanTotal: pengaduanTotal.total,
      pengaduanTerbaru,
      beritaTerbaru,
      penduduk: penduduk || {}
    });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------
// CRUD GENERIK: LIST
// ---------------------------------------------------------------------
exports.list = async (req, res, next) => {
  try {
    const entity = getEntityOr404(req, res);
    if (!entity) return;
    const [rows] = await db.query(`SELECT * FROM ${entity.table} ORDER BY ${entity.orderBy}`);
    res.render('admin/entity-list', {
      pageTitle: entity.label,
      entityKey: req.params.entity,
      entity,
      rows
    });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------
// CRUD GENERIK: FORM CREATE
// ---------------------------------------------------------------------
exports.createForm = (req, res) => {
  const entity = getEntityOr404(req, res);
  if (!entity) return;
  if (entity.noCreate) return res.redirect('/admin/' + req.params.entity);
  res.render('admin/entity-form', {
    pageTitle: 'Tambah ' + entity.label,
    entityKey: req.params.entity,
    entity,
    mode: 'create',
    row: {}
  });
};

// ---------------------------------------------------------------------
// CRUD GENERIK: SIMPAN CREATE
// ---------------------------------------------------------------------
exports.createSubmit = async (req, res, next) => {
  try {
    const entity = getEntityOr404(req, res);
    if (!entity) return;
    if (entity.noCreate) return res.redirect('/admin/' + req.params.entity);

    const { columns, placeholders, values, errorMsg } = await buildFieldData(entity, req, null);
    if (errorMsg) {
      req.flash('error', errorMsg);
      return res.redirect(`/admin/${req.params.entity}/create`);
    }

    const sql = `INSERT INTO ${entity.table} (${columns.join(',')}) VALUES (${placeholders.join(',')})`;
    await db.query(sql, values);

    req.flash('success', `${entity.label} berhasil ditambahkan.`);
    res.redirect('/admin/' + req.params.entity);
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------
// CRUD GENERIK: FORM EDIT
// ---------------------------------------------------------------------
exports.editForm = async (req, res, next) => {
  try {
    const entity = getEntityOr404(req, res);
    if (!entity) return;
    const [rows] = await db.query(`SELECT * FROM ${entity.table} WHERE id = ?`, [req.params.id]);
    if (!rows[0]) {
      req.flash('error', 'Data tidak ditemukan.');
      return res.redirect('/admin/' + req.params.entity);
    }
    res.render('admin/entity-form', {
      pageTitle: 'Edit ' + entity.label,
      entityKey: req.params.entity,
      entity,
      mode: 'edit',
      row: rows[0]
    });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------
// CRUD GENERIK: SIMPAN EDIT
// ---------------------------------------------------------------------
exports.editSubmit = async (req, res, next) => {
  try {
    const entity = getEntityOr404(req, res);
    if (!entity) return;
    const [existingRows] = await db.query(`SELECT * FROM ${entity.table} WHERE id = ?`, [req.params.id]);
    const existing = existingRows[0];
    if (!existing) {
      req.flash('error', 'Data tidak ditemukan.');
      return res.redirect('/admin/' + req.params.entity);
    }

    const { setClauses, values, errorMsg, uploadedFileFields } = await buildFieldData(entity, req, existing, true);
    if (errorMsg) {
      req.flash('error', errorMsg);
      return res.redirect(`/admin/${req.params.entity}/edit/${req.params.id}`);
    }

    // Hapus file lama jika ada file baru yang menggantikannya
    uploadedFileFields.forEach(({ field, oldValue }) => {
      if (oldValue) deleteUploadedFile(field.folder, oldValue);
    });

    values.push(req.params.id);
    const sql = `UPDATE ${entity.table} SET ${setClauses.join(', ')} WHERE id = ?`;
    await db.query(sql, values);

    req.flash('success', `${entity.label} berhasil diperbarui.`);
    res.redirect('/admin/' + req.params.entity);
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------
// CRUD GENERIK: HAPUS
// ---------------------------------------------------------------------
exports.deleteItem = async (req, res, next) => {
  try {
    const entity = getEntityOr404(req, res);
    if (!entity) return;
    const [rows] = await db.query(`SELECT * FROM ${entity.table} WHERE id = ?`, [req.params.id]);
    const row = rows[0];
    if (row) {
      // Hapus file terkait di uploads (jika ada field bertipe image/pdf)
      entity.fields.forEach((field) => {
        if ((field.type === 'image' || field.type === 'pdf') && row[field.name]) {
          deleteUploadedFile(field.folder, row[field.name]);
        }
      });
      await db.query(`DELETE FROM ${entity.table} WHERE id = ?`, [req.params.id]);
      req.flash('success', `${entity.label} berhasil dihapus.`);
    } else {
      req.flash('error', 'Data tidak ditemukan.');
    }
    res.redirect('/admin/' + req.params.entity);
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------
// Helper utama: membangun data kolom/nilai dari req.body + req.files
// sesuai definisi entity.fields, termasuk validasi wajib isi & slug.
// ---------------------------------------------------------------------
async function buildFieldData(entity, req, existing, isEdit) {
  const columns = [];
  const placeholders = [];
  const setClauses = [];
  const values = [];
  const uploadedFileFields = [];
  const files = req.files || [];

  for (const field of entity.fields) {
    let value;

    if (field.type === 'image' || field.type === 'pdf') {
      const file = files.find((f) => f.fieldname === field.name);
      if (file) {
        value = file.filename;
        uploadedFileFields.push({ field, oldValue: existing ? existing[field.name] : null });
      } else {
        // Tidak ada file baru diupload
        if (!isEdit && field.requiredOnCreate) {
          return { errorMsg: `${field.label} wajib diunggah.` };
        }
        if (isEdit) {
          // Pertahankan nilai lama, jangan diubah
          continue;
        }
        value = null;
      }
    } else {
      value = req.body[field.name];
      if (field.required && (value === undefined || String(value).trim() === '')) {
        return { errorMsg: `${field.label} wajib diisi.` };
      }
      if (field.type === 'number') {
        value = value === undefined || value === '' ? null : Number(value);
        if (value !== null && Number.isNaN(value)) {
          return { errorMsg: `${field.label} harus berupa angka.` };
        }
      } else if (typeof value === 'string') {
        value = value.trim();
      }
    }

    if (isEdit) {
      setClauses.push(`${field.name} = ?`);
      values.push(value === undefined ? null : value);
    } else {
      columns.push(field.name);
      placeholders.push('?');
      values.push(value === undefined ? null : value);
    }
  }

  // Penanganan slug otomatis (khusus entitas berita)
  if (entity.hasSlug) {
    const sourceValue = req.body[entity.hasSlug.from];
    const slug = await generateUniqueSlug(entity.table, sourceValue, isEdit ? req.params.id : null);
    if (isEdit) {
      setClauses.push(`${entity.hasSlug.to} = ?`);
      values.push(slug);
    } else {
      columns.push(entity.hasSlug.to);
      placeholders.push('?');
      values.push(slug);
    }
  }

  return { columns, placeholders, setClauses, values, uploadedFileFields };
}

// ---------------------------------------------------------------------
// PENGATURAN WEBSITE (singleton)
// ---------------------------------------------------------------------
exports.pengaturanForm = async (req, res, next) => {
  try {
    const [[row]] = await db.query('SELECT * FROM pengaturan_website ORDER BY id DESC LIMIT 1');
    res.render('admin/pengaturan', { pageTitle: 'Pengaturan Website', row: row || {} });
  } catch (err) { next(err); }
};

exports.pengaturanSubmit = async (req, res, next) => {
  try {
    const [[row]] = await db.query('SELECT * FROM pengaturan_website ORDER BY id DESC LIMIT 1');
    const { nama_desa, tagline, kecamatan, kabupaten, provinsi, kepala_desa, sambutan_kades } = req.body;

    if (!nama_desa || !nama_desa.trim()) {
      req.flash('error', 'Nama desa wajib diisi.');
      return res.redirect('/admin/pengaturan');
    }

    let logo = row ? row.logo : null;
    let foto_kades = row ? row.foto_kades : null;
    let foto_hero = row ? row.foto_hero : null;
    const files = req.files || [];
    const logoFile = files.find((f) => f.fieldname === 'logo');
    const kadesFile = files.find((f) => f.fieldname === 'foto_kades');
    const heroFile = files.find((f) => f.fieldname === 'foto_hero');
    if (logoFile) {
      if (logo) deleteUploadedFile('profil', logo);
      logo = logoFile.filename;
    }
    if (kadesFile) {
      if (foto_kades) deleteUploadedFile('profil', foto_kades);
      foto_kades = kadesFile.filename;
    }
    if (heroFile) {
      if (foto_hero) deleteUploadedFile('profil', foto_hero);
      foto_hero = heroFile.filename;
    }

    if (row) {
      await db.query(
        `UPDATE pengaturan_website SET nama_desa=?, tagline=?, kecamatan=?, kabupaten=?, provinsi=?, kepala_desa=?, sambutan_kades=?, logo=?, foto_kades=?, foto_hero=? WHERE id=?`,
        [nama_desa.trim(), tagline, kecamatan, kabupaten, provinsi, kepala_desa, sambutan_kades, logo, foto_kades, foto_hero, row.id]
      );
    } else {
      await db.query(
        `INSERT INTO pengaturan_website (nama_desa, tagline, kecamatan, kabupaten, provinsi, kepala_desa, sambutan_kades, logo, foto_kades, foto_hero) VALUES (?,?,?,?,?,?,?,?,?,?)`,
        [nama_desa.trim(), tagline, kecamatan, kabupaten, provinsi, kepala_desa, sambutan_kades, logo, foto_kades, foto_hero]
      );
    }

    req.flash('success', 'Pengaturan website berhasil disimpan.');
    res.redirect('/admin/pengaturan');
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------
// PROFIL DESA (singleton)
// ---------------------------------------------------------------------
exports.profilDesaForm = async (req, res, next) => {
  try {
    const [[row]] = await db.query('SELECT * FROM profil_desa ORDER BY id DESC LIMIT 1');
    res.render('admin/profil-desa', { pageTitle: 'Profil Desa', row: row || {} });
  } catch (err) { next(err); }
};

exports.profilDesaSubmit = async (req, res, next) => {
  try {
    const [[row]] = await db.query('SELECT * FROM profil_desa ORDER BY id DESC LIMIT 1');
    const { sejarah, visi, misi, luas_wilayah, batas_utara, batas_selatan, batas_timur, batas_barat, jumlah_dusun } = req.body;

    let foto = row ? row.foto : null;
    const files = req.files || [];
    const fotoFile = files.find((f) => f.fieldname === 'foto');
    if (fotoFile) {
      if (foto) deleteUploadedFile('profil', foto);
      foto = fotoFile.filename;
    }

    if (row) {
      await db.query(
        `UPDATE profil_desa SET sejarah=?, visi=?, misi=?, luas_wilayah=?, batas_utara=?, batas_selatan=?, batas_timur=?, batas_barat=?, jumlah_dusun=?, foto=? WHERE id=?`,
        [sejarah, visi, misi, luas_wilayah, batas_utara, batas_selatan, batas_timur, batas_barat, jumlah_dusun, foto, row.id]
      );
    } else {
      await db.query(
        `INSERT INTO profil_desa (sejarah, visi, misi, luas_wilayah, batas_utara, batas_selatan, batas_timur, batas_barat, jumlah_dusun, foto) VALUES (?,?,?,?,?,?,?,?,?,?)`,
        [sejarah, visi, misi, luas_wilayah, batas_utara, batas_selatan, batas_timur, batas_barat, jumlah_dusun, foto]
      );
    }

    req.flash('success', 'Profil desa berhasil disimpan.');
    res.redirect('/admin/profil-desa');
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------
// KONTAK DESA (singleton)
// ---------------------------------------------------------------------
exports.kontakForm = async (req, res, next) => {
  try {
    const [[row]] = await db.query('SELECT * FROM kontak_desa ORDER BY id DESC LIMIT 1');
    res.render('admin/kontak', { pageTitle: 'Kontak Desa', row: row || {} });
  } catch (err) { next(err); }
};

exports.kontakSubmit = async (req, res, next) => {
  try {
    const [[row]] = await db.query('SELECT * FROM kontak_desa ORDER BY id DESC LIMIT 1');
    const { alamat, telepon, email, jam_pelayanan, latitude, longitude, facebook, instagram, youtube } = req.body;

    const lat = latitude === '' ? null : Number(latitude);
    const lng = longitude === '' ? null : Number(longitude);
    if ((latitude && Number.isNaN(lat)) || (longitude && Number.isNaN(lng))) {
      req.flash('error', 'Latitude / Longitude harus berupa angka.');
      return res.redirect('/admin/kontak');
    }

    if (row) {
      await db.query(
        `UPDATE kontak_desa SET alamat=?, telepon=?, email=?, jam_pelayanan=?, latitude=?, longitude=?, facebook=?, instagram=?, youtube=? WHERE id=?`,
        [alamat, telepon, email, jam_pelayanan, lat, lng, facebook, instagram, youtube, row.id]
      );
    } else {
      await db.query(
        `INSERT INTO kontak_desa (alamat, telepon, email, jam_pelayanan, latitude, longitude, facebook, instagram, youtube) VALUES (?,?,?,?,?,?,?,?,?)`,
        [alamat, telepon, email, jam_pelayanan, lat, lng, facebook, instagram, youtube]
      );
    }

    req.flash('success', 'Data kontak berhasil disimpan.');
    res.redirect('/admin/kontak');
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------
// GANTI PASSWORD ADMIN
// ---------------------------------------------------------------------
exports.gantiPasswordForm = (req, res) => {
  res.render('admin/ganti-password', { pageTitle: 'Ganti Password' });
};

exports.gantiPasswordSubmit = async (req, res, next) => {
  try {
    const { password_lama, password_baru, konfirmasi_password } = req.body;
    const adminId = req.session.admin.id;

    if (!password_lama || !password_baru || !konfirmasi_password) {
      req.flash('error', 'Semua kolom wajib diisi.');
      return res.redirect('/admin/ganti-password');
    }
    if (password_baru.length < 6) {
      req.flash('error', 'Password baru minimal 6 karakter.');
      return res.redirect('/admin/ganti-password');
    }
    if (password_baru !== konfirmasi_password) {
      req.flash('error', 'Konfirmasi password baru tidak cocok.');
      return res.redirect('/admin/ganti-password');
    }

    const [[admin]] = await db.query('SELECT * FROM admins WHERE id = ?', [adminId]);
    const match = await bcrypt.compare(password_lama, admin.password);
    if (!match) {
      req.flash('error', 'Password lama tidak sesuai.');
      return res.redirect('/admin/ganti-password');
    }

    const hash = await bcrypt.hash(password_baru, 10);
    await db.query('UPDATE admins SET password = ? WHERE id = ?', [hash, adminId]);

    req.flash('success', 'Password berhasil diperbarui. Silakan login kembali.');
    res.redirect('/admin/ganti-password');
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------
// PENGADUAN: update status & tanggapan (memakai form generik entity-form)
// ---------------------------------------------------------------------
// (Ditangani oleh editSubmit generik di atas karena 'pengaduan' terdaftar di models/entities.js)
