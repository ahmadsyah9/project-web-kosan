# BACKEND API ENDPOINTS

## Base URL
```
http://localhost:3000/api/v1
```

## Auth Endpoints

### POST /user/register
Register akun baru (status = PENDING_DATA)

**Request:**
```json
{
  "nama": "Ahmad Syah",
  "email": "ahmad@email.com",
  "password": "password123"
}
```

**Response (201):**
```json
{
  "status": "success",
  "message": "Registrasi berhasil",
  "data": {
    "user": {
      "id": 1,
      "nama": "Ahmad Syah",
      "email": "ahmad@email.com",
      "role": "PENYEWA"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

### POST /user/login
Login dan dapatkan token

**Request:**
```json
{
  "email": "ahmad@email.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "status": "success",
  "message": "Login berhasil",
  "data": {
    "user": {
      "id": 1,
      "nama": "Ahmad Syah",
      "email": "ahmad@email.com",
      "role": "PENYEWA"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

## User Profile Endpoints

### GET /user/profile
Get current user profile (require auth)

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "status": "success",
  "message": "Profile berhasil diambil",
  "data": {
    "id": 1,
    "nama": "Ahmad Syah",
    "email": "ahmad@email.com",
    "noHp": "085123456789",
    "noKtp": "3304010101990001",
    "alamat": "Jl. Merdeka No. 10",
    "role": "PENYEWA",
    "status": "PROFILE_COMPLETE"
  }
}
```

---

### PUT /user/profile
Update profile (isi data diri) - require auth

**Headers:**
```
Authorization: Bearer {token}
```

**Request:**
```json
{
  "noHp": "085123456789",
  "noKtp": "3304010101990001",
  "alamat": "Jl. Merdeka No. 10"
}
```

**Response (200):**
```json
{
  "status": "success",
  "message": "Profile berhasil diupdate",
  "data": {
    "id": 1,
    "nama": "Ahmad Syah",
    "email": "ahmad@email.com",
    "noHp": "085123456789",
    "noKtp": "3304010101990001",
    "alamat": "Jl. Merdeka No. 10",
    "status": "PROFILE_COMPLETE"
  }
}
```

---

## Booking Endpoints

### POST /booking
Buat pesanan kamar (require auth, status = PROFILE_COMPLETE)

**Headers:**
```
Authorization: Bearer {token}
```

**Request:**
```json
{
  "kamarId": 1,
  "tanggalMasuk": "2026-01-20",
  "durasiButlan": 1
}
```

**Response (201):**
```json
{
  "status": "success",
  "message": "Pesanan kamar berhasil dibuat. Menunggu verifikasi admin.",
  "data": {
    "id": 5,
    "status": "PENDING_APPROVAL",
    "kamarId": 1,
    "tanggalMasuk": "2026-01-20T00:00:00.000Z",
    "durasiButlan": 1
  }
}
```

---

### GET /booking/me
Lihat pesanan user sendiri (require auth)

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "status": "success",
  "message": "Pesanan berhasil diambil",
  "data": [
    {
      "id": 5,
      "userId": 1,
      "kamarId": 1,
      "tanggalMasuk": "2026-01-20T00:00:00.000Z",
      "durasiButlan": 1,
      "status": "PENDING_APPROVAL",
      "createdAt": "2026-01-18T10:30:00.000Z",
      "updatedAt": "2026-01-18T10:30:00.000Z"
    }
  ]
}
```

---

## Admin Endpoints

### GET /booking
Lihat semua pesanan pending (require auth + ADMIN role)

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "status": "success",
  "message": "Pesanan pending berhasil diambil",
  "data": [
    {
      "id": 5,
      "userId": 1,
      "kamarId": 1,
      "tanggalMasuk": "2026-01-20T00:00:00.000Z",
      "durasiButlan": 1,
      "status": "PENDING_APPROVAL",
      "createdAt": "2026-01-18T10:30:00.000Z"
    }
  ]
}
```

---

### PUT /booking/:id/approve
Setujui pesanan kamar (require auth + ADMIN role)

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "status": "success",
  "message": "Pesanan berhasil disetujui",
  "data": {
    "id": 5,
    "userId": 1,
    "kamarId": 1,
    "status": "APPROVED",
    "approvedBy": 999,
    "approvedAt": "2026-01-18T11:00:00.000Z"
  }
}
```

**Side effects:**
- User status: PROFILE_COMPLETE → ACTIVE_TENANT
- Kamar status: KOSONG → TERISI
- Create tagihan for next month

---

### PUT /booking/:id/reject
Tolak pesanan kamar (require auth + ADMIN role)

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "status": "success",
  "message": "Pesanan berhasil ditolak",
  "data": {
    "id": 5,
    "userId": 1,
    "kamarId": 1,
    "status": "REJECTED"
  }
}
```

**Side effects:**
- User status tetap PROFILE_COMPLETE (bisa pesan ulang)
- Kamar status tetap KOSONG

---

## Error Responses

### 400 Bad Request
```json
{
  "status": "error",
  "message": "Email sudah terdaftar"
}
```

### 401 Unauthorized
```json
{
  "status": "error",
  "message": "Email atau password salah"
}
```

### 403 Forbidden
```json
{
  "status": "error",
  "message": "Hanya admin yang bisa mengakses"
}
```

### 404 Not Found
```json
{
  "status": "error",
  "message": "User tidak ditemukan"
}
```

---

## Status Reference

**User Status:**
- `PENDING_DATA` - Baru register, belum isi data diri
- `PROFILE_COMPLETE` - Data diri lengkap, bisa pesan kamar
- `ACTIVE_TENANT` - Sudah approve & tinggal di kamar
- `INACTIVE` - Non-aktif (tidak keost)

**Booking Status:**
- `PENDING_APPROVAL` - Menunggu verifikasi admin
- `APPROVED` - Disetujui admin
- `REJECTED` - Ditolak admin
- `CANCELLED` - Dibatalkan user
