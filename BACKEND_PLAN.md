# RENCANA IMPLEMENTASI BACKEND KOSAN

## 1. DATABASE SCHEMA UPDATES (Prisma)

### User Table (tambah field status)
```
- status: 'PENDING_DATA' | 'PROFILE_COMPLETE' | 'ACTIVE_TENANT' (default: PENDING_DATA)
```

### New Table: Booking (untuk pesanan kamar)
```
Booking {
  id: Int
  userId: Int
  kamarId: Int
  tanggalMasuk: DateTime
  durasiButlan: Int (1 atau 3)
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED'
  buktiPembayaran: String? (optional URL/path)
  catatan: String?
  createdAt: DateTime
  updatedAt: DateTime
  approvedBy: Int? (admin user id)
  approvedAt: DateTime?
}
```

### Kamar Table (tambah field)
```
- lastUpdatedAt: DateTime (untuk tracking perubahan status)
```

## 2. API ENDPOINTS YANG PERLU DIBUAT

### Auth Endpoints (sudah ada, tinggal extend)
- POST `/auth/register` ✓ (tambah: status = PENDING_DATA)
- POST `/auth/login` ✓ (tambah: validasi status user)
- GET `/auth/profile` ✓ (tambah: return status)

### User Profile Endpoints (NEW)
- PUT `/users/profile` — Update data diri (noHp, noKtp, alamat)
  - Validasi: user.status = PENDING_DATA
  - Return: status -> PROFILE_COMPLETE, kamar kosong yang bisa dipilih
  
- GET `/users/:id/profile` — Get profile user

### Booking Endpoints (NEW)
- POST `/bookings` — Buat pesanan kamar
  - Input: kamarId, tanggalMasuk, durasiButlan
  - Validasi: user.status = PROFILE_COMPLETE
  - Return: booking dengan status PENDING_APPROVAL
  
- GET `/bookings/me` — List booking user sendiri
- GET `/bookings` (admin only) — List semua booking PENDING_APPROVAL

### Admin Approval Endpoints (NEW)
- PUT `/bookings/:id/approve` (admin only)
  - Update booking.status = APPROVED, booking.approvedBy, booking.approvedAt
  - Update user.status = ACTIVE_TENANT
  - Update kamar.status = TERISI
  - Create tagihan for next month
  
- PUT `/bookings/:id/reject` (admin only)
  - Update booking.status = REJECTED
  - User status tetap PROFILE_COMPLETE (bisa pesan ulang)

### Admin Dashboard Endpoints (NEW)
- GET `/dashboard/admin/stats` — Summary (total penyewa aktif, kamar terisi, etc)
- GET `/dashboard/admin/tenants` — List penyewa aktif
- GET `/dashboard/admin/payments` — List tagihan & pembayaran

## 3. FILE YANG PERLU DIUPDATE/DIBUAT

### Update existing:
- `services/userService.ts` — Tambah profile update, status checking
- `controllers/userController.ts` — Tambah profile update endpoint
- `validators/userValidator.ts` — Tambah profile validation schema
- `types/index.ts` — Tambah Booking type

### Buat baru:
- `services/bookingService.ts` — Logic booking & approval
- `controllers/bookingController.ts` — Booking endpoints
- `routes/v1/bookingRoutes.ts` — Booking routes
- `validators/bookingValidator.ts` — Booking validation

### Database:
- Update `prisma/contract.prisma` — Add Booking model & update User/Kamar

## 4. ALUR IMPLEMENTASI (Step-by-step)

1. Update Prisma schema (Booking model)
2. Update User model (tambah status field)
3. Update userService & controller untuk profile update
4. Buat bookingService & controller
5. Add booking routes
6. Add admin approval logic
7. Test semua endpoint

## 5. PRIORITAS
- [ ] Update Prisma & migrate DB
- [ ] Update userService.updateProfile()
- [ ] Create bookingService & endpoints
- [ ] Admin approval endpoints
- [ ] Connect frontend ke backend
