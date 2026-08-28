-- =====================================================================
-- DATABASE: desa_semangat
-- Website Informasi Desa Semangat - Kec. Ledo, Kab. Bengkayang, Kalbar
-- Kompatibel dengan MySQL 5.7+ / MariaDB 10.3+ (cPanel Rumahweb)
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `desa_semangat`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `desa_semangat`;

-- ---------------------------------------------------------------------
-- TABEL: admins
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nama` VARCHAR(100) NOT NULL,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Password default: admin123 (WAJIB diganti setelah login pertama kali)
-- Hash di bawah dibuat dengan bcrypt saltRounds 10
INSERT INTO `admins` (`nama`, `username`, `password`) VALUES
('Administrator Desa Semangat', 'admin', '$2b$12$yclIbIPsQqo1OZIFrHWm4.O.q4UciOSOjJxzfbO/Lhu9fweg61NWy');

-- ---------------------------------------------------------------------
-- TABEL: pengaturan_website (singleton)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `pengaturan_website` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nama_desa` VARCHAR(100) NOT NULL,
  `tagline` VARCHAR(255),
  `kecamatan` VARCHAR(100),
  `kabupaten` VARCHAR(100),
  `provinsi` VARCHAR(100),
  `kepala_desa` VARCHAR(100),
  `sambutan_kades` TEXT,
  `foto_kades` VARCHAR(255),
  `logo` VARCHAR(255),
  `foto_hero` VARCHAR(255),
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `pengaturan_website`
(`nama_desa`,`tagline`,`kecamatan`,`kabupaten`,`provinsi`,`kepala_desa`,`sambutan_kades`,`foto_kades`,`logo`,`foto_hero`) VALUES
('Desa Semangat','Menuju Desa Digital, Maju, dan Mandiri','Kecamatan Ledo','Kabupaten Bengkayang','Kalimantan Barat','Yohanes Andi, S.Sos',
'Assalamualaikum Warahmatullahi Wabarakatuh dan salam sejahtera untuk kita semua. Selamat datang di website resmi Desa Semangat. Website ini kami hadirkan sebagai wujud komitmen pemerintah desa dalam mewujudkan transparansi informasi dan pelayanan publik berbasis digital. Melalui website ini, masyarakat dapat mengakses informasi desa, potensi UMKM, wisata, serta menyampaikan aspirasi dan pengaduan secara mudah. Mari bersama membangun Desa Semangat menjadi desa yang maju, mandiri, dan sejahtera. Terima kasih.',
NULL, NULL, NULL);

-- ---------------------------------------------------------------------
-- TABEL: kontak_desa (singleton)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `kontak_desa` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `alamat` VARCHAR(255),
  `telepon` VARCHAR(50),
  `email` VARCHAR(100),
  `jam_pelayanan` VARCHAR(150),
  `latitude` DECIMAL(10,7),
  `longitude` DECIMAL(10,7),
  `facebook` VARCHAR(255),
  `instagram` VARCHAR(255),
  `youtube` VARCHAR(255),
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `kontak_desa`
(`alamat`,`telepon`,`email`,`jam_pelayanan`,`latitude`,`longitude`,`facebook`,`instagram`,`youtube`) VALUES
('Kantor Desa Semangat, Kecamatan Ledo, Kabupaten Bengkayang, Kalimantan Barat 79263',
'0812-3456-7890','desasemangat.ledo@gmail.com','Senin - Jumat, 08.00 - 15.00 WIB',
1.0567000, 109.1789000,
'https://facebook.com/desasemangat','https://instagram.com/desasemangat','https://youtube.com/@desasemangat');

-- ---------------------------------------------------------------------
-- TABEL: profil_desa (singleton)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `profil_desa` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `sejarah` TEXT,
  `visi` TEXT,
  `misi` TEXT,
  `luas_wilayah` VARCHAR(100),
  `batas_utara` VARCHAR(150),
  `batas_selatan` VARCHAR(150),
  `batas_timur` VARCHAR(150),
  `batas_barat` VARCHAR(150),
  `jumlah_dusun` VARCHAR(100),
  `foto` VARCHAR(255),
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `profil_desa`
(`sejarah`,`visi`,`misi`,`luas_wilayah`,`batas_utara`,`batas_selatan`,`batas_timur`,`batas_barat`,`jumlah_dusun`,`foto`) VALUES
('Desa Semangat merupakan salah satu desa yang berada di wilayah Kecamatan Ledo, Kabupaten Bengkayang, Provinsi Kalimantan Barat. Desa ini terbentuk dari hasil pemekaran wilayah pada masa lalu dan berkembang menjadi desa yang dihuni oleh masyarakat multietnis dengan mata pencaharian utama di bidang pertanian, perkebunan, dan perdagangan. Nama Semangat dipilih sebagai representasi tekad dan semangat gotong royong masyarakat dalam membangun desa. Seiring berjalannya waktu, Desa Semangat terus bertransformasi mengikuti perkembangan zaman, termasuk dalam hal pelayanan publik yang kini mulai merambah ke ranah digital.',
'Terwujudnya Desa Semangat yang Maju, Mandiri, Sejahtera, dan Berbudaya melalui Tata Kelola Pemerintahan yang Transparan dan Pelayanan Berbasis Digital.',
'1. Meningkatkan kualitas pelayanan publik yang transparan, akuntabel, dan berbasis teknologi informasi.\n2. Mengoptimalkan potensi ekonomi desa melalui pengembangan UMKM dan sektor pariwisata.\n3. Meningkatkan kualitas sumber daya manusia melalui pendidikan dan pelatihan.\n4. Membangun infrastruktur desa yang merata dan berkelanjutan.\n5. Melestarikan budaya dan gotong royong masyarakat desa.',
'12,5 km²','Desa Sinar Baru, Kecamatan Ledo','Desa Ledo Kembang, Kecamatan Ledo','Desa Suka Maju, Kecamatan Ledo','Hutan Lindung Kecamatan Ledo','4 Dusun',NULL);

-- ---------------------------------------------------------------------
-- TABEL: perangkat_desa
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `perangkat_desa` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nama` VARCHAR(100) NOT NULL,
  `jabatan` VARCHAR(100) NOT NULL,
  `foto` VARCHAR(255),
  `periode` VARCHAR(50),
  `no_hp` VARCHAR(30),
  `urutan` INT DEFAULT 0,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `perangkat_desa` (`nama`,`jabatan`,`foto`,`periode`,`no_hp`,`urutan`) VALUES
('Yohanes Andi, S.Sos','Kepala Desa',NULL,'2023 - 2029','0812-1111-0001',1),
('Maria Susanti','Sekretaris Desa',NULL,'2023 - 2029','0812-1111-0002',2),
('Bambang Hartono','Kaur Pemerintahan',NULL,'2023 - 2029','0812-1111-0003',3),
('Rina Wulandari','Kaur Keuangan',NULL,'2023 - 2029','0812-1111-0004',4),
('Agus Setiawan','Kaur Perencanaan',NULL,'2023 - 2029','0812-1111-0005',5),
('Dedi Kurniawan','Kepala Dusun I',NULL,'2023 - 2029','0812-1111-0006',6);

-- ---------------------------------------------------------------------
-- TABEL: penduduk (rekap data kependudukan per tahun)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `penduduk` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tahun` YEAR NOT NULL,
  `jumlah_kk` INT DEFAULT 0,
  `jumlah_laki` INT DEFAULT 0,
  `jumlah_perempuan` INT DEFAULT 0,
  `jumlah_total` INT DEFAULT 0,
  `keterangan` VARCHAR(255),
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `penduduk` (`tahun`,`jumlah_kk`,`jumlah_laki`,`jumlah_perempuan`,`jumlah_total`,`keterangan`) VALUES
(2023, 812, 1654, 1598, 3252, 'Data hasil sensus desa tahun 2023'),
(2024, 835, 1689, 1622, 3311, 'Data hasil pemutakhiran data desa tahun 2024'),
(2025, 861, 1720, 1655, 3375, 'Data hasil pemutakhiran data desa tahun 2025');

-- ---------------------------------------------------------------------
-- TABEL: berita
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `berita` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `judul` VARCHAR(200) NOT NULL,
  `slug` VARCHAR(220) NOT NULL UNIQUE,
  `kategori` VARCHAR(100) DEFAULT 'Umum',
  `isi` TEXT NOT NULL,
  `foto` VARCHAR(255),
  `penulis` VARCHAR(100) DEFAULT 'Admin Desa',
  `dilihat` INT DEFAULT 0,
  `tanggal` DATE NOT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `berita` (`judul`,`slug`,`kategori`,`isi`,`foto`,`penulis`,`dilihat`,`tanggal`) VALUES
('Peluncuran Website Resmi Desa Semangat Menuju Desa Digital','peluncuran-website-resmi-desa-semangat','Pemerintahan',
'Pemerintah Desa Semangat resmi meluncurkan website resmi desa sebagai bagian dari program transformasi menuju Desa Digital. Website ini dikembangkan bersama mahasiswa KKN Teknologi Informasi dan diharapkan dapat mempermudah akses informasi bagi masyarakat, mulai dari profil desa, data kependudukan, potensi UMKM, wisata, hingga layanan pengaduan masyarakat secara online. Kepala Desa Semangat menyampaikan apresiasi kepada seluruh pihak yang terlibat dalam pengembangan website ini dan berharap masyarakat dapat memanfaatkannya dengan baik.',
NULL,'Admin Desa', 152, '2026-07-20'),
('Gotong Royong Pembersihan Saluran Irigasi Dusun I','gotong-royong-pembersihan-saluran-irigasi','Kegiatan',
'Warga Dusun I Desa Semangat bersama perangkat desa melaksanakan kegiatan gotong royong pembersihan saluran irigasi guna mengantisipasi musim penghujan. Kegiatan ini rutin dilakukan setiap tiga bulan sekali sebagai bentuk kepedulian bersama terhadap kelancaran sistem pengairan sawah warga.',
NULL,'Admin Desa', 98, '2026-07-15'),
('Pelatihan Digital Marketing untuk Pelaku UMKM Desa','pelatihan-digital-marketing-umkm-desa','UMKM',
'Sebanyak 30 pelaku UMKM Desa Semangat mengikuti pelatihan digital marketing yang diselenggarakan oleh Pemerintah Desa bekerja sama dengan mahasiswa KKN. Pelatihan ini bertujuan meningkatkan kemampuan pelaku usaha dalam memasarkan produk melalui media sosial dan marketplace online.',
NULL,'Admin Desa', 76, '2026-07-10'),
('Musyawarah Desa Penyusunan APBDes Tahun 2026','musyawarah-desa-penyusunan-apbdes-2026','Pemerintahan',
'Pemerintah Desa Semangat menyelenggarakan musyawarah desa dalam rangka penyusunan Anggaran Pendapatan dan Belanja Desa (APBDes) tahun anggaran 2026. Musyawarah dihadiri oleh BPD, tokoh masyarakat, dan perwakilan warga dari seluruh dusun.',
NULL,'Admin Desa', 64, '2026-06-28'),
('Panen Raya Padi Desa Semangat Meningkat 15 Persen','panen-raya-padi-desa-semangat','Pertanian',
'Hasil panen padi musim ini di Desa Semangat mengalami peningkatan sebesar 15 persen dibandingkan tahun sebelumnya berkat penerapan sistem tanam yang lebih baik dan bantuan bibit unggul dari Dinas Pertanian setempat.',
NULL,'Admin Desa', 121, '2026-06-15');

-- ---------------------------------------------------------------------
-- TABEL: potensi_desa
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `potensi_desa` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nama` VARCHAR(150) NOT NULL,
  `kategori` VARCHAR(100),
  `deskripsi` TEXT,
  `foto` VARCHAR(255),
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `potensi_desa` (`nama`,`kategori`,`deskripsi`,`foto`) VALUES
('Perkebunan Karet Rakyat','Perkebunan','Desa Semangat memiliki lahan perkebunan karet rakyat seluas lebih dari 200 hektar yang menjadi salah satu sumber ekonomi utama masyarakat.',NULL),
('Persawahan Padi Organik','Pertanian','Sebagian besar lahan pertanian di Desa Semangat mulai beralih ke sistem pertanian padi organik untuk meningkatkan kualitas hasil panen.',NULL),
('Kerajinan Anyaman Rotan','Kerajinan','Kelompok pengrajin di Desa Semangat memproduksi berbagai kerajinan anyaman rotan khas Kalimantan Barat yang mulai dipasarkan hingga luar daerah.',NULL),
('Perikanan Air Tawar','Perikanan','Sejumlah warga mengembangkan budidaya ikan air tawar seperti nila dan lele sebagai potensi ekonomi tambahan desa.',NULL);

-- ---------------------------------------------------------------------
-- TABEL: umkm
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `umkm` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nama_usaha` VARCHAR(150) NOT NULL,
  `pemilik` VARCHAR(100),
  `kategori` VARCHAR(100),
  `deskripsi` TEXT,
  `alamat` VARCHAR(255),
  `no_hp` VARCHAR(30),
  `foto` VARCHAR(255),
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `umkm` (`nama_usaha`,`pemilik`,`kategori`,`deskripsi`,`alamat`,`no_hp`,`foto`) VALUES
('Keripik Singkong Bu Yanti','Yanti','Makanan Ringan','Produsen keripik singkong dengan berbagai varian rasa, menjadi oleh-oleh khas Desa Semangat.','Dusun I, Desa Semangat','0813-2222-0001',NULL),
('Anyaman Rotan Pak Herman','Herman','Kerajinan','Usaha kerajinan tangan anyaman rotan berupa tas, tikar, dan perabot rumah tangga.','Dusun II, Desa Semangat','0813-2222-0002',NULL),
('Warung Kopi Semangat','Rudi Hartono','Kuliner','Warung kopi khas dengan biji kopi lokal Kalimantan Barat, menjadi tempat berkumpul warga.','Dusun I, Desa Semangat','0813-2222-0003',NULL),
('Konveksi Jahit Ibu Siti','Siti Aminah','Fashion','Usaha jahit dan konveksi pakaian seragam serta pakaian adat untuk acara desa.','Dusun III, Desa Semangat','0813-2222-0004',NULL);

-- ---------------------------------------------------------------------
-- TABEL: wisata
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `wisata` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nama` VARCHAR(150) NOT NULL,
  `deskripsi` TEXT,
  `lokasi` VARCHAR(255),
  `foto` VARCHAR(255),
  `jam_operasional` VARCHAR(100),
  `tiket` VARCHAR(100),
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `wisata` (`nama`,`deskripsi`,`lokasi`,`foto`,`jam_operasional`,`tiket`) VALUES
('Air Terjun Riam Semangat','Destinasi wisata alam air terjun dengan pemandangan hijau pegunungan yang menyegarkan, cocok untuk wisata keluarga dan pecinta alam.','Dusun III, Desa Semangat',NULL,'08.00 - 17.00 WIB','Rp 10.000 / orang'),
('Bukit Pandang Semangat','Spot wisata bukit dengan pemandangan hamparan sawah dan perkebunan yang indah, populer untuk menikmati matahari terbenam.','Dusun II, Desa Semangat',NULL,'06.00 - 18.00 WIB','Rp 5.000 / orang'),
('Kampung Wisata Budaya Dayak','Kawasan wisata budaya yang menampilkan rumah adat, kesenian, dan tradisi masyarakat Dayak di sekitar Desa Semangat.','Dusun IV, Desa Semangat',NULL,'08.00 - 16.00 WIB','Gratis');

-- ---------------------------------------------------------------------
-- TABEL: galeri
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `galeri` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `judul` VARCHAR(150) NOT NULL,
  `kategori` VARCHAR(100),
  `foto` VARCHAR(255) NOT NULL,
  `tanggal` DATE,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `galeri` (`judul`,`kategori`,`foto`,`tanggal`) VALUES
('Kegiatan Gotong Royong Warga','Kegiatan','default-galeri.jpg','2026-07-15'),
('Panorama Sawah Desa Semangat','Pemandangan','default-galeri.jpg','2026-06-10'),
('Perayaan Hari Kemerdekaan RI','Kegiatan','default-galeri.jpg','2025-08-17'),
('Pelatihan UMKM Desa','Kegiatan','default-galeri.jpg','2026-07-10'),
('Air Terjun Riam Semangat','Wisata','default-galeri.jpg','2026-05-20'),
('Kantor Desa Semangat','Fasilitas','default-galeri.jpg','2026-01-05');

-- ---------------------------------------------------------------------
-- TABEL: apb_desa
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `apb_desa` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tahun` YEAR NOT NULL,
  `jenis` ENUM('Pendapatan','Belanja','Pembiayaan') NOT NULL DEFAULT 'Belanja',
  `kategori` VARCHAR(150),
  `uraian` VARCHAR(255) NOT NULL,
  `jumlah_anggaran` DECIMAL(15,2) DEFAULT 0,
  `jumlah_realisasi` DECIMAL(15,2) DEFAULT 0,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `apb_desa` (`tahun`,`jenis`,`kategori`,`uraian`,`jumlah_anggaran`,`jumlah_realisasi`) VALUES
(2026,'Pendapatan','Dana Desa','Dana Desa dari APBN', 950000000.00, 950000000.00),
(2026,'Pendapatan','PADes','Pendapatan Asli Desa', 45000000.00, 38000000.00),
(2026,'Belanja','Penyelenggaraan Pemerintahan','Belanja Penyelenggaraan Pemerintahan Desa', 320000000.00, 280000000.00),
(2026,'Belanja','Pembangunan','Belanja Pembangunan Infrastruktur Desa', 450000000.00, 390000000.00),
(2026,'Belanja','Pembinaan Masyarakat','Belanja Pembinaan Kemasyarakatan', 120000000.00, 95000000.00),
(2026,'Belanja','Pemberdayaan Masyarakat','Belanja Pemberdayaan Masyarakat Desa', 105000000.00, 80000000.00);

-- ---------------------------------------------------------------------
-- TABEL: dokumen_publik
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `dokumen_publik` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `judul` VARCHAR(200) NOT NULL,
  `kategori` VARCHAR(100),
  `file_pdf` VARCHAR(255) NOT NULL,
  `tanggal_upload` DATE,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- (Data dokumen dikosongkan; silakan upload dokumen melalui panel admin)

-- ---------------------------------------------------------------------
-- TABEL: layanan_desa
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `layanan_desa` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nama_layanan` VARCHAR(150) NOT NULL,
  `deskripsi` TEXT,
  `syarat` TEXT,
  `prosedur` TEXT,
  `waktu` VARCHAR(100),
  `biaya` VARCHAR(100) DEFAULT 'Gratis',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `layanan_desa` (`nama_layanan`,`deskripsi`,`syarat`,`prosedur`,`waktu`,`biaya`) VALUES
('Surat Keterangan Domisili','Layanan pembuatan surat keterangan domisili untuk keperluan administrasi warga.','1. Fotokopi KTP\n2. Fotokopi KK\n3. Surat pengantar RT/RW','1. Mengisi formulir permohonan\n2. Menyerahkan berkas persyaratan\n3. Verifikasi oleh perangkat desa\n4. Surat diterbitkan','1 Hari Kerja','Gratis'),
('Surat Keterangan Tidak Mampu (SKTM)','Layanan pembuatan surat keterangan tidak mampu untuk keperluan bantuan sosial, beasiswa, atau kesehatan.','1. Fotokopi KTP\n2. Fotokopi KK\n3. Surat pengantar RT/RW','1. Mengisi formulir permohonan\n2. Survey lapangan (jika diperlukan)\n3. Surat diterbitkan','1-2 Hari Kerja','Gratis'),
('Surat Pengantar Nikah','Layanan pembuatan surat pengantar untuk keperluan pernikahan di KUA.','1. Fotokopi KTP kedua calon pengantin\n2. Fotokopi KK\n3. Fotokopi akta kelahiran','1. Mengisi formulir N1-N4\n2. Verifikasi data\n3. Surat diterbitkan','1 Hari Kerja','Gratis'),
('Surat Keterangan Usaha (SKU)','Layanan pembuatan surat keterangan usaha untuk keperluan perizinan UMKM dan pengajuan bantuan modal.','1. Fotokopi KTP\n2. Fotokopi KK\n3. Foto lokasi usaha','1. Mengisi formulir permohonan\n2. Verifikasi lokasi usaha\n3. Surat diterbitkan','1-2 Hari Kerja','Gratis');

-- ---------------------------------------------------------------------
-- TABEL: pengaduan
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `pengaduan` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nama_pelapor` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100),
  `no_hp` VARCHAR(30),
  `kategori` VARCHAR(100) DEFAULT 'Umum',
  `isi_pengaduan` TEXT NOT NULL,
  `status` ENUM('Baru','Diproses','Selesai') DEFAULT 'Baru',
  `response_admin` TEXT,
  `tanggal` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `pengaduan` (`nama_pelapor`,`email`,`no_hp`,`kategori`,`isi_pengaduan`,`status`,`response_admin`) VALUES
('Sutrisno','sutrisno@example.com','0813-9999-0001','Infrastruktur','Jalan menuju Dusun II sudah mulai rusak dan berlubang, mohon segera diperbaiki.','Diproses','Terima kasih atas laporannya, saat ini sedang dalam proses pengajuan anggaran perbaikan jalan.'),
('Wati Suryani','wati@example.com','0813-9999-0002','Pelayanan','Mohon jam pelayanan kantor desa untuk hari Sabtu dapat dipertimbangkan kembali.','Baru',NULL);

-- =====================================================================
-- SELESAI
-- =====================================================================
