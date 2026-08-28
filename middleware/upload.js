// =====================================================================
// middleware/upload.js
// Konfigurasi multer untuk upload gambar (jpg/jpeg/png/webp) & PDF
// Menyimpan file ke public/uploads/<folder> dengan nama unik
// =====================================================================

const multer = require('multer');
const path = require('path');
const fs = require('fs');

const UPLOAD_ROOT = path.join(__dirname, '..', 'public', 'uploads');

const IMAGE_TYPES = /jpeg|jpg|png|webp/;
const PDF_TYPES = /pdf/;

function makeStorage(defaultFolder) {
  return multer.diskStorage({
    destination: function (req, file, cb) {
      // folder bisa ditentukan lewat req.uploadFolder (diset di route), fallback ke defaultFolder
      const folder = req.uploadFolder || defaultFolder || 'lainnya';
      const dest = path.join(UPLOAD_ROOT, folder);
      if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
      }
      cb(null, dest);
    },
    filename: function (req, file, cb) {
      const ext = path.extname(file.originalname).toLowerCase();
      const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
      cb(null, uniqueName);
    }
  });
}

function imageFileFilter(req, file, cb) {
  const extValid = IMAGE_TYPES.test(path.extname(file.originalname).toLowerCase());
  const mimeValid = IMAGE_TYPES.test(file.mimetype);
  if (extValid && mimeValid) {
    return cb(null, true);
  }
  cb(new Error('Hanya file gambar berformat JPG, JPEG, PNG, atau WEBP yang diizinkan.'));
}

function pdfFileFilter(req, file, cb) {
  const extValid = PDF_TYPES.test(path.extname(file.originalname).toLowerCase());
  const mimeValid = file.mimetype === 'application/pdf';
  if (extValid && mimeValid) {
    return cb(null, true);
  }
  cb(new Error('Hanya file PDF yang diizinkan.'));
}

// Upload gambar umum (max 3MB)
const uploadImage = multer({
  storage: makeStorage('lainnya'),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: imageFileFilter
});

// Upload dokumen PDF (max 5MB)
const uploadPdf = multer({
  storage: makeStorage('dokumen'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: pdfFileFilter
});

// Upload campuran (dipakai oleh CRUD generik yang bisa berisi field image ATAU pdf)
const uploadMixed = multer({
  storage: makeStorage('lainnya'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    const isPdf = PDF_TYPES.test(path.extname(file.originalname).toLowerCase()) && file.mimetype === 'application/pdf';
    const isImage = IMAGE_TYPES.test(path.extname(file.originalname).toLowerCase()) && IMAGE_TYPES.test(file.mimetype);
    if (isPdf || isImage) return cb(null, true);
    cb(new Error('Format file tidak diizinkan. Gunakan JPG, JPEG, PNG, WEBP, atau PDF.'));
  }
});

// Upload generik (.any()) dipakai oleh CRUD admin generik.
// Folder tujuan ditentukan secara dinamis lewat req.uploadFolder
// (di-set oleh middleware setUploadFolder sebelum multer berjalan)
const uploadAny = multer({
  storage: makeStorage(null),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    const isPdf = PDF_TYPES.test(path.extname(file.originalname).toLowerCase()) && file.mimetype === 'application/pdf';
    const isImage = IMAGE_TYPES.test(path.extname(file.originalname).toLowerCase()) && IMAGE_TYPES.test(file.mimetype);
    if (isPdf || isImage) return cb(null, true);
    cb(new Error('Format file tidak diizinkan. Gunakan JPG, JPEG, PNG, WEBP, atau PDF.'));
  }
}).any();

module.exports = { uploadImage, uploadPdf, uploadMixed, uploadAny };

