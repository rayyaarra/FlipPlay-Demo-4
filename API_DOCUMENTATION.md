# FlipPlay API Documentation

## Base URL

```text
http://127.0.0.1:8000/api
```

## 1. Authentication

### 1.1 Register

| Informasi | Keterangan |
|---|---|
| Method | POST |
| Endpoint | `/auth/register` |
| Auth | Tidak diperlukan |
| Role | Public |
| Deskripsi | Mendaftarkan akun pengguna baru dengan role default user. |

**Request Body (JSON):**

```json
{
    "name": "Nama Pengguna",
    "email": "user@example.com",
    "password": "password123"
}
```

### 1.2 Login

| Informasi | Keterangan |
|---|---|
| Method | POST |
| Endpoint | `/auth/login` |
| Auth | Tidak diperlukan |
| Role | Public |
| Deskripsi | Memverifikasi akun pengguna dan menghasilkan access token JWT. |

**Request Body (JSON):**

```json
{
    "email": "user@example.com",
    "password": "password123"
}
```

Response login berisi `access_token`, `token_type`, dan `expires_in`.

### 1.3 Logout

| Informasi | Keterangan |
|---|---|
| Method | POST |
| Endpoint | `/auth/logout` |
| Auth | Bearer Token |
| Role | Authenticated |
| Deskripsi | Mengakhiri sesi autentikasi dan menonaktifkan token yang digunakan. |

**Header:**

```http
Authorization: Bearer {access_token}
```

### 1.4 Get Profile

| Informasi | Keterangan |
|---|---|
| Method | GET |
| Endpoint | `/auth/me` |
| Auth | Bearer Token |
| Role | Authenticated |
| Deskripsi | Mendapatkan informasi pengguna yang sedang login. |

**Header:**

```http
Authorization: Bearer {access_token}
```

## 2. Media

### 2.1 Get All Media

| Informasi | Keterangan |
|---|---|
| Method | GET |
| Endpoint | `/media` |
| Auth | Tidak diperlukan |
| Role | Public |
| Deskripsi | Menampilkan seluruh daftar konten media FlipPlay. |

### 2.2 Get Media Detail

| Informasi | Keterangan |
|---|---|
| Method | GET |
| Endpoint | `/media/{id}` |
| Auth | Bearer Token |
| Role | Creator |
| Deskripsi | Menampilkan detail konten berdasarkan ID media. |

**Header:**

```http
Authorization: Bearer {access_token}
```

### 2.3 Create Media

| Informasi | Keterangan |
|---|---|
| Method | POST |
| Endpoint | `/media` |
| Auth | Bearer Token |
| Role | Creator |
| Deskripsi | Menambahkan konten media baru beserta thumbnail. |

**Header:**

```http
Authorization: Bearer {access_token}
```

**Request Body: Form Data**

| Key | Type | Keterangan |
|---|---|---|
| judul | Text | Judul konten |
| jenis | Text | Jenis konten |
| genre | Text | Genre konten |
| thumbnail | File | Gambar thumbnail (opsional) |

### 2.4 Update Media

| Informasi | Keterangan |
|---|---|
| Method | POST dengan `_method=PATCH` |
| Endpoint | `/media/{id}` |
| Auth | Bearer Token |
| Role | Creator |
| Deskripsi | Mengubah informasi konten berdasarkan ID media. |

**Header:**

```http
Authorization: Bearer {access_token}
```

**Request Body: Form Data**

| Key | Type | Keterangan |
|---|---|---|
| _method | Text | PATCH |
| judul | Text | Judul konten |
| jenis | Text | Jenis konten |
| genre | Text | Genre konten |
| thumbnail | File | Thumbnail baru (opsional) |

### 2.5 Delete Media

| Informasi | Keterangan |
|---|---|
| Method | DELETE |
| Endpoint | `/media/{id}` |
| Auth | Bearer Token |
| Role | Creator |
| Deskripsi | Menghapus konten media berdasarkan ID. |

**Header:**

```http
Authorization: Bearer {access_token}
```

## 3. HTTP Response

| Status Code | Keterangan |
|---|---|
| 200 OK | Request berhasil |
| 201 Created | Data berhasil dibuat |
| 401 Unauthorized | Belum login atau token tidak valid |
| 403 Forbidden | Tidak memiliki hak akses |
| 404 Not Found | Data tidak ditemukan |
| 422 Unprocessable Entity | Validasi data gagal |

## 4. Authentication dan Authorization

FlipPlay menggunakan JSON Web Token (JWT) sebagai mekanisme autentikasi dan Role-Based Access Control (RBAC) untuk membatasi hak akses pengguna.

### Jenis Akses

- **Public:** Endpoint dapat diakses tanpa autentikasi.
- **Authenticated:** Endpoint membutuhkan JWT yang valid.
- **Creator:** Endpoint membutuhkan JWT valid dengan role `creator`.

### Pembagian Role

| Role | Hak Akses |
|---|---|
| User | Melihat daftar konten dan mengakses fitur pengguna. |
| Creator | Melihat konten serta mengelola konten melalui Creator Studio. |

### Mekanisme Keamanan

1. Pengguna melakukan login menggunakan email dan password.
2. Backend memberikan access token JWT.
3. Frontend menyimpan token dan role pengguna.
4. Token dikirim melalui header Authorization menggunakan Bearer Token.
5. Middleware memeriksa validitas token dan hak akses pengguna.
6. Request tanpa token valid mendapatkan respons 401.
7. Request dari role yang tidak memiliki izin mendapatkan respons 403.

## 5. Pengujian API

Pengujian endpoint dilakukan menggunakan Postman Collection.

Skenario pengujian meliputi:

- Register dan login pengguna.
- Mengakses profil pengguna.
- Logout.
- Mengambil daftar dan detail media.
- Menambahkan, mengubah, dan menghapus media.
- Menguji request tanpa token (401).
- Menguji request dengan role yang tidak sesuai (403).
- Menguji request dengan token Creator (200).

Untuk request API, gunakan header:

Accept: application/json