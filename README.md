# FlipPlay - Platform Media

FlipPlay merupakan aplikasi platform media berbasis web yang memungkinkan pengguna melihat berbagai konten media. Aplikasi ini juga menyediakan fitur pengelolaan konten melalui Creator Studio yang hanya dapat diakses oleh pengguna dengan role **Creator**.

Project ini dikembangkan sebagai bagian dari tugas praktikum Pemrograman Web dengan mengintegrasikan Laravel REST API dan frontend menggunakan HTML, CSS, serta JavaScript.

## 1. Teknologi yang Digunakan

- **Laravel** – Backend REST API.
- **PHP** – Bahasa pemrograman backend.
- **SQLite** – Database aplikasi.
- **JWT Authentication** – Autentikasi menggunakan JSON Web Token.
- **HTML** – Struktur halaman frontend.
- **CSS** – Tampilan dan desain frontend.
- **JavaScript** – Integrasi frontend dengan REST API.
- **Postman** – Pengujian endpoint API.

## 2. Fitur Aplikasi

### A. Autentikasi
- Registrasi akun baru.
- Login menggunakan email dan password.
- Autentikasi menggunakan JWT.
- Penyimpanan token dan role pengguna.
- Logout dan penghapusan token.

### B. Beranda
- Menampilkan daftar konten media dari API.
- Menampilkan judul, jenis, genre, dan thumbnail konten.
- Konten dapat dilihat oleh pengguna tanpa harus memiliki role Creator.

### C. Creator Studio
- Hanya dapat diakses oleh pengguna dengan role Creator.
- Menambahkan konten media.
- Mengedit konten media.
- Menghapus konten media.
- Mengunggah thumbnail menggunakan FormData.

### D. Keamanan dan Hak Akses
- Menggunakan Bearer Token pada protected route.
- Menerapkan middleware autentikasi JWT.
- Menerapkan pembatasan akses berdasarkan role.
- Menangani respons HTTP 401 Unauthorized dan 403 Forbidden.
- Menerapkan route guard pada halaman Creator Studio.

### E. Loading dan Penanganan Error
- Menampilkan loading state ketika mengambil atau mengirim data.
- Menonaktifkan tombol submit selama proses berlangsung.
- Menampilkan pesan kesalahan ketika request gagal.
- Menampilkan pesan validasi berdasarkan field.

## 3. Struktur Folder Project

```text
FlipPlay-Demo/
│
├── app/
├── bootstrap/
├── config/
├── database/
├── public/
├── resources/
├── routes/
├── storage/
├── tests/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── .env
├── .env.example
├── API_DOCUMENTATION.md
├── README.md
├── composer.json
└── artisan
```

## 4. Cara Menjalankan Backend

### A. Persiapan Project

1. Buka folder utama project FlipPlay menggunakan VS Code.
2. Buka terminal pada folder project.
3. Install dependency Laravel:

```bash
composer install
```

4. Salin file `.env.example` menjadi `.env`:

```bash
copy .env.example .env
```

5. Generate application key:

```bash
php artisan key:generate
```

6. Pastikan konfigurasi database pada `.env` menggunakan SQLite:

```env
DB_CONNECTION=sqlite
```

7. Pastikan file database SQLite tersedia sesuai konfigurasi project.

### B. Persiapan Database dan JWT

Jalankan migration:

```bash
php artisan migrate
```

Generate JWT secret jika belum tersedia:

```bash
php artisan jwt:secret
```

Buat symbolic link untuk penyimpanan file:

```bash
php artisan storage:link
```

### C. Menjalankan Laravel

Jalankan server Laravel:

```bash
php artisan serve
```

Backend dapat diakses melalui:

```text
http://127.0.0.1:8000
```

## 5. Cara Menjalankan Frontend

1. Buka folder `frontend` pada project FlipPlay.
2. Buka file `index.html`.
3. Jalankan menggunakan ekstensi Live Server pada VS Code.
4. Pastikan backend Laravel sudah berjalan.
5. Frontend akan terhubung dengan REST API melalui konfigurasi Base API URL pada file `app.js`.

Base API URL:

```javascript
const API_BASE_URL = 'http://127.0.0.1:8000/api';
```

## 6. Akun Pengujian

Berikut akun yang dapat digunakan untuk menguji aplikasi:

### A. Creator

| Informasi | Data |
|---|---|
| Email | creator@flipplay.com |
| Password | creator123 |
| Role | creator |

Creator memiliki hak akses untuk membuka Creator Studio dan mengelola konten media.

### B. User

| Informasi | Data |
|---|---|
| Email | userflipplay@example.com |
| Password | password123 |
| Role | user |

User hanya dapat mengakses halaman utama dan tidak memiliki hak akses untuk membuka Creator Studio.

## 7. Dokumentasi Endpoint API

Base URL:

```text
http://127.0.0.1:8000/api
```

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | /auth/register | Registrasi pengguna |
| POST | /auth/login | Login pengguna |
| POST | /auth/logout | Logout pengguna |
| GET | /auth/me | Mendapatkan informasi pengguna |
| GET | /media | Menampilkan daftar konten |
| GET | /media/{id} | Menampilkan detail konten |
| POST | /media | Menambahkan konten |
| PUT/PATCH | /media/{id} | Mengubah konten |
| DELETE | /media/{id} | Menghapus konten |

Untuk informasi autentikasi, role, parameter, dan detail setiap endpoint, dapat dilihat pada file `API_DOCUMENTATION.md`.

## 8. Pengujian API

Pengujian endpoint dilakukan menggunakan Postman Collection.

Pengujian mencakup:

- Registrasi pengguna.
- Login dan mendapatkan JWT.
- Mengakses informasi pengguna.
- Logout.
- Mengambil daftar dan detail konten.
- Menambahkan konten.
- Mengubah konten.
- Menghapus konten.
- Menguji akses tanpa token (401 Unauthorized).
- Menguji akses dengan role yang tidak sesuai (403 Forbidden).
- Menguji akses dengan token Creator (200 OK).

Pada request API, gunakan header:

```http
Accept: application/json
```

Untuk endpoint yang membutuhkan autentikasi, gunakan:

```http
Authorization: Bearer {access_token}
```

## 9. Konfigurasi Environment

Project menyediakan file `.env.example` sebagai contoh konfigurasi environment.

File tersebut berisi konfigurasi dasar aplikasi, database, dan JWT tanpa menyertakan nilai rahasia dari environment lokal.

Jangan membagikan file `.env` yang berisi application key, JWT secret, atau informasi sensitif lainnya.

## 10. Pengembang

Project FlipPlay dikembangkan sebagai bagian dari tugas praktikum **Pemrograman Web**.