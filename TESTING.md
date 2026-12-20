# Testing Complete Booking Workflow

## Workflow Summary

User → Register → Edit Profile → Book Room → Admin Approve → Active Tenant

## Full Testing Flow

### 1. Register & Create Account (Status: PENDING_DATA)
```
POST /api/v1/user/register
{
  "nama": "Ahmad Syah",
  "email": "ahmad@email.com",
  "password": "password123"
}

Response (201):
{
  "status": "success",
  "message": "Registrasi berhasil",
  "data": {
    "user": {
      "id": 1,
      "nama": "Ahmad Syah",
      "email": "ahmad@email.com",
      "role": "PENYEWA",
      "status": "PENDING_DATA"  ← Status is PENDING_DATA
    },
    "token": "eyJhbGc..."
  }
}
```

**Frontend**: User redirected to `/profil/edit` to complete data

---

### 2. Complete Profile Data (Status: PROFILE_COMPLETE)
```
PUT /api/v1/user/profile
Headers: Authorization: Bearer {token}
Body:
{
  "noHp": "085123456789",
  "noKtp": "3304010101990001",
  "alamat": "Jl. Merdeka No. 10"
}

Response (200):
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
    "status": "PROFILE_COMPLETE"  ← Status auto-updated to PROFILE_COMPLETE
  }
}
```

**Frontend**: ProfilSaya page shows "Siap Pesan Kamar" button

---

### 3. Book a Room (Status: PROFILE_COMPLETE, Booking: PENDING_APPROVAL)
```
POST /api/v1/booking
Headers: Authorization: Bearer {token}
Body:
{
  "kamarId": 1,
  "tanggalMasuk": "2026-01-20",
  "durasiButlan": 1
}

Response (201):
{
  "status": "success",
  "message": "Pesanan kamar berhasil dibuat. Menunggu verifikasi admin.",
  "data": {
    "id": 5,
    "userId": 1,
    "kamarId": 1,
    "tanggalMasuk": "2026-01-20T00:00:00.000Z",
    "durasiButlan": 1,
    "status": "PENDING_APPROVAL"  ← Waiting for admin approval
  }
}
```

**Frontend**: Redirect to ProfilSaya, booking appears with "Menunggu" status

---

### 4. Admin Views Pending Bookings
```
GET /api/v1/booking
Headers: Authorization: Bearer {admin-token}

Response (200):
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

**Frontend**: Admin sees booking in `/admin/booking-approval` dashboard

---

### 5. Admin Approves Booking (User Status: ACTIVE_TENANT, Booking: APPROVED)
```
PUT /api/v1/booking/5/approve
Headers: Authorization: Bearer {admin-token}

Response (200):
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

**Side Effects**:
- User status: PROFILE_COMPLETE → ACTIVE_TENANT
- Kamar status: KOSONG → TERISI
- TODO: Create tagihan for next month

**Frontend**: Booking status shows "Disetujui" badge

---

### 6. User Views Approved Booking
```
GET /api/v1/booking/me
Headers: Authorization: Bearer {token}

Response (200):
{
  "status": "success",
  "message": "Pesanan berhasil diambil",
  "data": [
    {
      "id": 5,
      "userId": 1,
      "kamarId": 1,
      "status": "APPROVED",
      "approvedAt": "2026-01-18T11:00:00.000Z",
      ...
    }
  ]
}
```

**Frontend**: ProfilSaya page shows booking dengan status "Disetujui"

---

## Testing Checklist

### Frontend
- [ ] Register page connects to backend API
- [ ] After register, redirect to edit profile
- [ ] Edit profile updates backend
- [ ] Profile complete auto-updates status
- [ ] BookingWizard shows only available kamar
- [ ] Booking creates pesanan dengan PENDING_APPROVAL
- [ ] ProfilSaya shows user status & all bookings
- [ ] ProfilSaya shows booking status changes in real-time

### Backend
- [ ] User register creates account with PENDING_DATA status
- [ ] updateProfile auto-sets status to PROFILE_COMPLETE when all 3 fields filled
- [ ] Can't create booking if status is PENDING_DATA
- [ ] Can create booking if status is PROFILE_COMPLETE
- [ ] Booking created dengan PENDING_APPROVAL status
- [ ] Admin can list pending bookings
- [ ] Admin approve booking:
  - [ ] Sets booking.status = APPROVED
  - [ ] Sets booking.approvedBy = admin.id
  - [ ] Sets booking.approvedAt = now
  - [ ] Updates user.status = ACTIVE_TENANT
  - [ ] Updates kamar.status = TERISI
- [ ] Admin reject booking:
  - [ ] Sets booking.status = REJECTED
  - [ ] User status stays PROFILE_COMPLETE (can rebook)

### Database
- [ ] User table has status column
- [ ] Booking table exists with all fields
- [ ] Kamar table has updatedAt field
- [ ] Relations work: User → Booking, Kamar → Booking

---

## Manual Test Walkthrough

1. **Frontend Start**:
   ```bash
   cd frontend
   npm run dev
   ```

2. **Backend Start** (dari api folder):
   ```bash
   cd api
   npm run dev
   ```

3. **Register User**:
   - Go to http://localhost:5173/register
   - Fill: nama, email, password
   - Click "Daftar"
   - Should redirect to `/profil/edit`

4. **Complete Profile**:
   - Fill: noHp, noKtp, alamat
   - Click "Simpan Profil"
   - Should show success & redirect to `/profil`

5. **View Profile**:
   - See status "Siap Pesan Kamar"
   - See button "Pesan Kamar"

6. **Book a Room**:
   - Click "Pesan Kamar"
   - Select available room
   - Pick move-in date
   - Click "Pesan Sekarang"
   - Should show success & redirect to `/profil`

7. **View Booking**:
   - On `/profil`, see booking under "Pesanan Kamar"
   - Status should be "Menunggu" (PENDING_APPROVAL)

8. **Admin Approval**:
   - Login as admin
   - Go to `/admin/booking-approval`
   - See pending booking
   - Click "Setujui"
   - Booking status should change to "Disetujui"

9. **Verify Changes**:
   - User logs in again
   - User status should now be "Penyewa Aktif" (ACTIVE_TENANT)
   - Booking status should be "Disetujui"

---

## Common Issues & Troubleshooting

### 401 Unauthorized on booking endpoints
- Check token is included in Authorization header
- Token format: `Bearer {token}`
- Login again if token expired

### Can't book room (PENDING_DATA error)
- User must complete profile first
- Redirect to `/profil/edit`
- Fill all 3 fields: noHp, noKtp, alamat

### Kamar list empty
- Seed kamar data first: `npm run seed:kamar`
- Or use API to create: POST /api/v1/kamar

### Admin can't see bookings
- Verify user role is "ADMIN"
- Check token is admin token
- Bookings endpoint requires admin role

