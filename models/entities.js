// =====================================================================
// models/entities.js
// Definisi konfigurasi setiap entitas (tabel) yang dikelola dari admin.
// Dipakai oleh adminController untuk membangun CRUD generik
// (list, create, edit, delete) beserta validasi & upload file.
// =====================================================================

const entities = {
  pengumuman: {
    table: 'pengumuman',
    label: 'Pengumuman Berjalan',
    icon: 'bi-megaphone-fill',
    orderBy: 'urutan ASC, id DESC',
    fields: [
      { name: 'isi', label: 'Isi Pengumuman', type: 'text', required: true },
      { name: 'urutan', label: 'Urutan Tampil', type: 'number' },
      { name: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Nonaktif'] }
    ]
  },
  slider: {
    table: 'slider_beranda',
    label: 'Slider Beranda',
    icon: 'bi-images',
    orderBy: 'urutan ASC, id ASC',
    fields: [
      { name: 'judul', label: 'Judul Slide', type: 'text' },
      { name: 'subjudul', label: 'Sub Judul / Keterangan', type: 'text' },
      { name: 'gambar', label: 'Gambar Slide', type: 'image', folder: 'slider', requiredOnCreate: true },
      { name: 'urutan', label: 'Urutan Tampil', type: 'number' },
      { name: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Nonaktif'] }
    ]
  },
  perangkat: {
    table: 'perangkat_desa',
    label: 'Perangkat Desa',
    icon: 'bi-people-fill',
    orderBy: 'urutan ASC, id ASC',
    fields: [
      { name: 'nama', label: 'Nama Lengkap', type: 'text', required: true },
      { name: 'jabatan', label: 'Jabatan', type: 'text', required: true },
      { name: 'periode', label: 'Periode Jabatan', type: 'text' },
      { name: 'no_hp', label: 'No. HP', type: 'text' },
      { name: 'urutan', label: 'Urutan Tampil', type: 'number' },
      { name: 'foto', label: 'Foto', type: 'image', folder: 'perangkat' }
    ]
  },
  penduduk: {
    table: 'penduduk',
    label: 'Data Penduduk',
    icon: 'bi-bar-chart-fill',
    orderBy: 'tahun DESC',
    fields: [
      { name: 'tahun', label: 'Tahun', type: 'number', required: true },
      { name: 'jumlah_kk', label: 'Jumlah KK', type: 'number' },
      { name: 'jumlah_laki', label: 'Jumlah Laki-laki', type: 'number' },
      { name: 'jumlah_perempuan', label: 'Jumlah Perempuan', type: 'number' },
      { name: 'jumlah_total', label: 'Jumlah Total', type: 'number' },
      { name: 'keterangan', label: 'Keterangan', type: 'textarea' }
    ]
  },
  berita: {
    table: 'berita',
    label: 'Berita',
    icon: 'bi-newspaper',
    orderBy: 'tanggal DESC, id DESC',
    fields: [
      { name: 'judul', label: 'Judul Berita', type: 'text', required: true },
      { name: 'kategori', label: 'Kategori', type: 'text' },
      { name: 'isi', label: 'Isi Berita', type: 'textarea', required: true },
      { name: 'penulis', label: 'Penulis', type: 'text' },
      { name: 'tanggal', label: 'Tanggal', type: 'date', required: true },
      { name: 'foto', label: 'Foto Berita', type: 'image', folder: 'berita' }
    ],
    hasSlug: { from: 'judul', to: 'slug' }
  },
  potensi: {
    table: 'potensi_desa',
    label: 'Potensi Desa',
    icon: 'bi-tree-fill',
    orderBy: 'id DESC',
    fields: [
      { name: 'nama', label: 'Nama Potensi', type: 'text', required: true },
      { name: 'kategori', label: 'Kategori', type: 'text' },
      { name: 'deskripsi', label: 'Deskripsi', type: 'textarea' },
      { name: 'foto', label: 'Foto', type: 'image', folder: 'potensi' }
    ]
  },
  umkm: {
    table: 'umkm',
    label: 'UMKM',
    icon: 'bi-shop',
    orderBy: 'id DESC',
    fields: [
      { name: 'nama_usaha', label: 'Nama Usaha', type: 'text', required: true },
      { name: 'pemilik', label: 'Nama Pemilik', type: 'text' },
      { name: 'kategori', label: 'Kategori', type: 'text' },
      { name: 'deskripsi', label: 'Deskripsi', type: 'textarea' },
      { name: 'alamat', label: 'Alamat', type: 'text' },
      { name: 'no_hp', label: 'No. HP / WhatsApp', type: 'text' },
      { name: 'foto', label: 'Foto Usaha', type: 'image', folder: 'umkm' }
    ]
  },
  wisata: {
    table: 'wisata',
    label: 'Wisata',
    icon: 'bi-mountain',
    orderBy: 'id DESC',
    fields: [
      { name: 'nama', label: 'Nama Wisata', type: 'text', required: true },
      { name: 'deskripsi', label: 'Deskripsi', type: 'textarea' },
      { name: 'lokasi', label: 'Lokasi', type: 'text' },
      { name: 'jam_operasional', label: 'Jam Operasional', type: 'text' },
      { name: 'tiket', label: 'Harga Tiket', type: 'text' },
      { name: 'foto', label: 'Foto', type: 'image', folder: 'wisata' }
    ]
  },
  galeri: {
    table: 'galeri',
    label: 'Galeri',
    icon: 'bi-images',
    orderBy: 'id DESC',
    fields: [
      { name: 'judul', label: 'Judul', type: 'text', required: true },
      { name: 'kategori', label: 'Kategori', type: 'text' },
      { name: 'tanggal', label: 'Tanggal', type: 'date' },
      { name: 'foto', label: 'Foto', type: 'image', folder: 'galeri', requiredOnCreate: true }
    ]
  },
  apbdesa: {
    table: 'apb_desa',
    label: 'APB Desa',
    icon: 'bi-cash-coin',
    orderBy: 'tahun DESC, id DESC',
    fields: [
      { name: 'tahun', label: 'Tahun Anggaran', type: 'number', required: true },
      { name: 'jenis', label: 'Jenis', type: 'select', options: ['Pendapatan', 'Belanja', 'Pembiayaan'], required: true },
      { name: 'kategori', label: 'Kategori', type: 'text' },
      { name: 'uraian', label: 'Uraian', type: 'text', required: true },
      { name: 'jumlah_anggaran', label: 'Jumlah Anggaran (Rp)', type: 'number' },
      { name: 'jumlah_realisasi', label: 'Jumlah Realisasi (Rp)', type: 'number' }
    ]
  },
  dokumen: {
    table: 'dokumen_publik',
    label: 'Dokumen Publik',
    icon: 'bi-file-earmark-pdf',
    orderBy: 'id DESC',
    fields: [
      { name: 'judul', label: 'Judul Dokumen', type: 'text', required: true },
      { name: 'kategori', label: 'Kategori', type: 'text' },
      { name: 'tanggal_upload', label: 'Tanggal Upload', type: 'date' },
      { name: 'file_pdf', label: 'File PDF', type: 'pdf', folder: 'dokumen', requiredOnCreate: true }
    ]
  },
  layanan: {
    table: 'layanan_desa',
    label: 'Pelayanan Desa',
    icon: 'bi-clipboard-check',
    orderBy: 'id DESC',
    fields: [
      { name: 'nama_layanan', label: 'Nama Layanan', type: 'text', required: true },
      { name: 'deskripsi', label: 'Deskripsi', type: 'textarea' },
      { name: 'syarat', label: 'Syarat (satu baris = satu syarat)', type: 'textarea' },
      { name: 'prosedur', label: 'Prosedur (satu baris = satu langkah)', type: 'textarea' },
      { name: 'waktu', label: 'Waktu Penyelesaian', type: 'text' },
      { name: 'biaya', label: 'Biaya', type: 'text' }
    ]
  },
  pengaduan: {
    table: 'pengaduan',
    label: 'Pengaduan Masyarakat',
    icon: 'bi-megaphone-fill',
    orderBy: 'tanggal DESC',
    readonlyFields: ['nama_pelapor', 'email', 'no_hp', 'kategori', 'isi_pengaduan', 'tanggal'],
    fields: [
      { name: 'nama_pelapor', label: 'Nama Pelapor', type: 'text', required: true },
      { name: 'email', label: 'Email', type: 'text' },
      { name: 'no_hp', label: 'No. HP', type: 'text' },
      { name: 'kategori', label: 'Kategori', type: 'text' },
      { name: 'isi_pengaduan', label: 'Isi Pengaduan', type: 'textarea', required: true },
      { name: 'status', label: 'Status', type: 'select', options: ['Baru', 'Diproses', 'Selesai'] },
      { name: 'response_admin', label: 'Tanggapan Admin', type: 'textarea' }
    ],
    noCreate: true
  }
};

module.exports = entities;
