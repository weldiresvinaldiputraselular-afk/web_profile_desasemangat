# Website Desa Semangat

Website informasi & menuju Desa Digital untuk **Desa Semangat**, Kecamatan Ledo,
Kabupaten Bengkayang, Kalimantan Barat. Dibangun untuk program **KKN Teknologi
Informasi** menggunakan Node.js, Express.js, EJS, Bootstrap 5, dan MySQL/MariaDB.

Dirancang agar 100% kompatibel dengan hosting **Rumahweb Indonesia** (paket Large,
cPanel, Node.js App, MySQL/MariaDB) — tanpa memerlukan VPS, Docker, atau layanan
cloud pihak ketiga.

---

## 1. Teknologi yang Digunakan

- Node.js + Express.js (CommonJS)
- EJS (template engine)
- Bootstrap 5 + Bootstrap Icons
- MySQL / MariaDB via `mysql2`
- `bcrypt` — hash password admin
- `express-session` + `express-mysql-session` — sesi login tersimpan di database
- `multer` — upload gambar & PDF
- `dotenv` — konfigurasi environment
- `helmet` — header keamanan HTTP
- `express-rate-limit` — proteksi brute-force login & spam pengaduan
- `connect-flash` — pesan notifikasi
- Leaflet + OpenStreetMap — peta lokasi desa

---

## 2. Struktur Folder

```
desa-semangat/
├── app.js                 # Entry point aplikasi
├── package.json
├── database.sql           # Skema database + data demo
├── .env.example            # Contoh konfigurasi environment
├── .gitignore
├── README.md
├── config/
│   └── db.js               # Koneksi pool MySQL/MariaDB
├── controllers/
│   ├── publicController.js
│   ├── adminController.js
│   └── authController.js
├── middleware/
│   ├── auth.js              # Proteksi halaman admin
│   ├── upload.js            # Konfigurasi multer
│   └── rateLimiter.js
├── models/
│   └── entities.js          # Definisi entitas untuk CRUD generik admin
├── routes/
│   ├── publicRoutes.js
│   └── adminRoutes.js
├── views/
│   ├── partials/            # header, footer, navbar admin
│   ├── public/               # halaman publik
│   ├── admin/                 # dashboard & form admin
│   └── errors/                # halaman 404 & 500
└── public/
    ├── css/                    # style.css, admin.css
    ├── js/                     # main.js, admin.js
    └── uploads/                # folder hasil upload (kosong saat awal)
```

---

## 3. Menjalankan di Komputer Lokal (Localhost)

### 3.1. Prasyarat

- Node.js versi 16 ke atas ([https://nodejs.org](https://nodejs.org))
- MySQL atau MariaDB (bisa memakai XAMPP / Laragon / MySQL Server langsung)
- Editor kode, disarankan VS Code

### 3.2. Langkah instalasi

1. **Extract** file `desa-semangat.zip`, lalu buka folder hasil extract di VS Code.

2. **Install dependency** — buka terminal di dalam folder project, jalankan:

   ```bash
   npm install
   ```

3. **Buat database** — buka phpMyAdmin / MySQL Workbench / terminal `mysql`, lalu jalankan:

   ```sql
   CREATE DATABASE desa_semangat CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

   Atau langsung import file `database.sql` yang sudah berisi perintah
   `CREATE DATABASE IF NOT EXISTS` di baris paling atas.

4. **Import `database.sql`**

   Lewat phpMyAdmin: pilih database `desa_semangat` → tab **Import** → pilih file
   `database.sql` → klik **Go**.

   Atau lewat terminal:

   ```bash
   mysql -u root -p desa_semangat < database.sql
   ```

5. **Buat file `.env`** — salin dari `.env.example`:

   ```bash
   cp .env.example .env
   ```

   Lalu sesuaikan isinya dengan konfigurasi database lokal Anda, contoh:

   ```env
   PORT=8080
   NODE_ENV=development
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=desa_semangat
   SESSION_SECRET=ganti_dengan_string_rahasia_yang_sangat_panjang_dan_acak
   ```

   > ⚠️ Password database **tidak pernah** ditulis langsung di kode (hardcode).
   > Semua kredensial dibaca dari file `.env`, yang **tidak** ikut di-upload ke
   > repository publik (lihat `.gitignore`).

6. **Jalankan aplikasi**

   ```bash
   npm start
   ```

   Jika berhasil, terminal akan menampilkan:

   ```
   [DATABASE] Koneksi ke MySQL/MariaDB berhasil.
   =================================================
    Website Desa Semangat berjalan di port 8080
    Mode: development
   =================================================
   ```

7. **Buka di browser**

   - Website publik: [http://localhost:8080](http://localhost:8080)
   - Panel admin: [http://localhost:8080/admin/login](http://localhost:8080/admin/login)

### 3.3. Login Admin (default)

| Username | Password  |
|----------|-----------|
| `admin`  | `admin123` |

> 🔐 **Wajib** login lalu segera ganti password melalui menu **Admin → Ganti
> Password** setelah instalasi pertama kali, sebelum website dipublikasikan.

---

## 4. Upload ke Hosting Rumahweb (cPanel + Node.js App + MySQL)

Panduan berikut menggunakan paket **Rumahweb Large** dengan fitur **Setup Node.js
App** dan **MySQL Databases** di cPanel.

### 4.1. Membuat Database MySQL di cPanel

1. Login ke **cPanel** Rumahweb Anda.
2. Buka menu **MySQL® Databases**.
3. Pada bagian **Create New Database**, isi nama database (misal `desa_semangat`),
   klik **Create Database**.
   - Catatan: cPanel biasanya menambahkan prefix otomatis, misal
     `namauser_desa_semangat`.
4. Pada bagian **MySQL Users → Add New User**, buat user baru dan password yang
   kuat, lalu klik **Create User**.
5. Pada bagian **Add User To Database**, pilih user dan database yang baru dibuat,
   klik **Add**, lalu centang **ALL PRIVILEGES** → **Make Changes**.
6. Catat: nama database lengkap, nama user lengkap, dan password — akan dipakai
   di file `.env` pada server.

### 4.2. Import `database.sql` via phpMyAdmin

1. Di cPanel, buka menu **phpMyAdmin**.
2. Pilih database yang baru dibuat (`namauser_desa_semangat`) di sidebar kiri.
3. Klik tab **Import**, klik **Choose File**, pilih file `database.sql`.
4. Klik **Go** dan tunggu hingga proses import selesai.

   > 💡 Jika `database.sql` masih memiliki baris `CREATE DATABASE` di bagian
   > atas, Anda bisa menghapus/mengabaikan baris tersebut karena database sudah
   > dibuat lewat cPanel — cukup pastikan Anda mengimpor ke dalam database yang
   > benar (yang sudah dipilih di sidebar).

### 4.3. Upload File Project

1. Compress ulang folder project (**tanpa** folder `node_modules` dan file
   `.env`) menjadi `.zip`, atau upload langsung folder hasil extract dari
   `desa-semangat.zip` yang Anda unduh.
2. Di cPanel, buka **File Manager**, arahkan ke luar `public_html` (disarankan
   membuat folder khusus, misal `/home/namauser/desa-semangat`, agar tidak bisa
   diakses publik secara langsung sebelum diarahkan lewat Node.js App).
3. Upload file zip project, lalu klik kanan → **Extract**.

### 4.4. Setup Node.js App di cPanel

1. Di cPanel, buka menu **Setup Node.js App**.
2. Klik **Create Application**.
3. Isi form:
   - **Node.js version**: pilih versi 16 ke atas (gunakan versi terbaru yang tersedia).
   - **Application mode**: `Production`.
   - **Application root**: folder tempat Anda meng-upload project, misal
     `desa-semangat`.
   - **Application URL**: pilih domain / subdomain yang akan dipakai.
   - **Application startup file**: `app.js`
4. Klik **Create**.

### 4.5. Install Dependency (`npm install`) di Server

1. Setelah aplikasi dibuat, cPanel akan menampilkan tombol/perintah untuk masuk
   ke **virtual environment** Node.js Anda (biasanya berupa perintah `source
   ...` yang bisa disalin).
2. Buka **Terminal** di cPanel (menu **Terminal**), jalankan perintah `source`
   tersebut untuk masuk ke environment Node.js aplikasi Anda.
3. Masuk ke folder aplikasi:

   ```bash
   cd ~/desa-semangat
   ```

4. Jalankan:

   ```bash
   npm install
   ```

   Tunggu hingga seluruh dependency (express, ejs, mysql2, bcrypt, dll) selesai
   terpasang.

   > Alternatif: di halaman **Setup Node.js App**, cPanel juga biasanya
   > menyediakan tombol **Run NPM Install** langsung dari antarmuka web.

### 4.6. Mengatur Environment Variable

Ada dua cara:

**Cara A — lewat antarmuka Setup Node.js App (disarankan):**

Pada halaman detail aplikasi Node.js Anda, cari bagian **Environment
Variables**, lalu tambahkan satu per satu:

| Name | Value |
|------|-------|
| `NODE_ENV` | `production` |
| `DB_HOST` | `localhost` |
| `DB_PORT` | `3306` |
| `DB_USER` | `namauser_dbuser` |
| `DB_PASSWORD` | `password_database_anda` |
| `DB_NAME` | `namauser_desa_semangat` |
| `SESSION_SECRET` | string acak panjang, misal hasil dari `openssl rand -hex 32` |

> Catatan: variabel `PORT` **tidak perlu** diisi manual — Rumahweb/cPanel akan
> otomatis menyuntikkan port internal yang benar, dan `app.js` sudah menangani
> ini lewat `process.env.PORT || 8080`.

**Cara B — lewat file `.env` di server:**

Salin `.env.example` menjadi `.env` di root folder aplikasi lewat File Manager
atau Terminal, lalu isi sesuai kredensial database di atas.

### 4.7. Restart Aplikasi Node.js

Setiap kali Anda mengubah file kode atau environment variable, aplikasi harus
di-restart agar perubahan diterapkan:

1. Buka **Setup Node.js App** di cPanel.
2. Cari aplikasi Anda pada daftar, klik tombol **Restart**.

### 4.8. Menghubungkan Domain

1. Jika menggunakan domain utama, arahkan **Application URL** pada Setup
   Node.js App ke domain tersebut (`www.desasemangat.id`, misalnya).
2. Jika menggunakan subdomain, buat subdomain terlebih dahulu di menu
   **Domains → Create A New Domain / Subdomain**, lalu pilih subdomain tersebut
   sebagai **Application URL**.
3. Pastikan **Document Root**/Application URL mengarah dengan benar — cPanel
   Node.js App akan otomatis membuat proxy dari domain ke aplikasi Node.js Anda
   (biasanya melalui Passenger), sehingga Anda **tidak perlu** mengatur
   `.htaccess` secara manual.

### 4.9. Mengaktifkan SSL (HTTPS)

1. Di cPanel, buka menu **SSL/TLS Status** atau **AutoSSL**.
2. Centang domain yang digunakan, klik **Run AutoSSL** (Rumahweb umumnya
   menyediakan SSL gratis via Let's Encrypt/AutoSSL untuk domain yang sudah
   terhubung dengan benar).
3. Setelah SSL aktif, set `NODE_ENV=production` (sudah dilakukan di langkah 4.6)
   agar cookie sesi login admin diberi flag `secure` dan hanya dikirim lewat
   HTTPS.
4. Aktifkan **Force HTTPS Redirect** di menu **Domains** cPanel agar semua
   akses `http://` otomatis dialihkan ke `https://`.

### 4.10. Cek Akhir

- Buka `https://domainanda.com` — halaman beranda desa harus tampil.
- Buka `https://domainanda.com/admin/login` — login dengan akun admin default,
  lalu **segera ganti password**.
- Coba upload gambar/dokumen dari panel admin untuk memastikan folder
  `public/uploads/` memiliki izin tulis (permission) yang benar. Jika gagal,
  set permission folder `public/uploads` ke `755` lewat File Manager.

---

## 5. Catatan Keamanan

- Password admin di-hash menggunakan **bcrypt**, tidak pernah disimpan dalam
  bentuk teks biasa.
- Sesi login memakai **express-session** dengan store MySQL
  (`express-mysql-session`) agar tetap valid meski aplikasi Node.js di-restart
  oleh hosting.
- **helmet** mengaktifkan header keamanan HTTP (CSP, dsb).
- **express-rate-limit** membatasi percobaan login (mencegah brute-force) dan
  jumlah pengiriman form pengaduan (mencegah spam).
- Semua query database menggunakan **prepared statement** (parameterized
  query) melalui `mysql2`, sehingga aman dari SQL Injection.
- Upload file divalidasi lewat **multer** — hanya menerima JPG/JPEG/PNG/WEBP
  untuk gambar dan PDF untuk dokumen, dengan batas ukuran file.
- Kredensial database **tidak pernah** ditulis langsung di kode; seluruhnya
  dibaca dari environment variable (`.env` / Environment Variables cPanel).

---

## 6. Lisensi

Dikembangkan untuk keperluan **Program KKN Teknologi Informasi — Desa
Semangat**, Kecamatan Ledo, Kabupaten Bengkayang, Kalimantan Barat.
