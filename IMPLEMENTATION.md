# Kosan H. Dadang - Booking Workflow Implementation

## Overview

Complete implementation of rental room booking management system dengan status-based user workflow dan admin approval system.

**Status**: ✅ Backend fully implemented, ✅ Frontend fully integrated

---

## Architecture

### Technology Stack
- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Express.js + TypeScript + Prisma 8 (SQL)
- **Database**: PostgreSQL (via Prisma)
- **Authentication**: JWT tokens + bcrypt password hashing
- **State Management**: React hooks + localStorage

### Project Structure
```
web-kosan/
├── api/                          # Backend (Express + TypeScript)
│   ├── src/
│   │   ├── controllers/          # Request handlers
│   │   ├── services/             # Business logic
│   │   ├── routes/               # API endpoints
│   │   ├── middlewares/          # Auth, error handling
│   │   ├── types/                # TypeScript interfaces
│   │   ├── validators/           # Input validation (Zod)
│   │   └── prisma/               # Database schema
│   └── package.json              # Dependencies
│
└── frontend/                     # React SPA
    ├── src/
    │   ├── pages/
    │   │   ├── admin/            # Admin dashboard pages
    │   │   └── user/             # Tenant pages
    │   ├── components/           # Reusable components
    │   ├── services/             # API client wrappers
    │   ├── lib/                  # Utilities
    │   └── types/                # TypeScript types
    └── package.json
```

---

## User Workflow (Alur Sistem)

### Phase 1: Registration & Profile Setup
```
1. User Register
   └─ POST /api/v1/user/register
   └─ User status: PENDING_DATA
   └─ Frontend: Redirect to /profil/edit

2. Complete Profile (Fill: noHp, noKtp, alamat)
   └─ PUT /api/v1/user/profile
   └─ User status: PENDING_DATA → PROFILE_COMPLETE (auto)
   └─ Frontend: Show "Siap Pesan Kamar" button
```

### Phase 2: Booking Request
```
3. User Books Room
   └─ POST /api/v1/booking
   └─ Booking status: PENDING_APPROVAL
   └─ Frontend: Show booking in profile dengan "Menunggu" badge
   └─ Database: Kamar still KOSONG (can be booked by others)

4. Admin Views Pending Bookings
   └─ GET /api/v1/booking (admin only)
   └─ Show all bookings awaiting approval
   └─ Frontend: /admin/booking-approval dashboard
```

### Phase 3: Admin Approval
```
5. Admin Approves Booking
   └─ PUT /api/v1/booking/:id/approve (admin only)
   └─ Updates:
      ├─ Booking status: PENDING_APPROVAL → APPROVED
      ├─ User status: PROFILE_COMPLETE → ACTIVE_TENANT
      ├─ Kamar status: KOSONG → TERISI
      └─ Set approvedBy & approvedAt
   └─ TODO: Create tagihan (invoice) for first month

   Alternative: Admin Rejects
   └─ PUT /api/v1/booking/:id/reject (admin only)
   └─ Booking status: PENDING_APPROVAL → REJECTED
   └─ User status: stays PROFILE_COMPLETE (can rebook)
   └─ Kamar status: stays KOSONG
```

### Phase 4: Active Tenancy
```
6. User Views Active Booking
   └─ GET /api/v1/booking/me
   └─ See booking dengan "Disetujui" status
   └─ Dashboard shows: Kamar Terisi, User Status: ACTIVE_TENANT
   └─ Access to: Tagihan, Riwayat Pembayaran, Laporan Masalah
```

---

## Database Schema

### User Model
```prisma
model User {
  id        Int       @id @default(autoincrement())
  nama      String
  email     String    @unique
  password  String    (hashed with bcrypt)
  noHp      String?
  noKtp     String?
  alamat    String?
  pekerjaan String?
  role      Role      @default(PENYEWA)
  status    StatusUser @default(PENDING_DATA)
  
  relations:
  - sewa: Sewa[]
  - booking: Booking[]
  - approvalsGiven: Booking[] @relation("approver")
}

enum StatusUser {
  PENDING_DATA          # Baru register, belum isi data
  PROFILE_COMPLETE      # Data lengkap, bisa pesan kamar
  ACTIVE_TENANT         # Sudah approve & tinggal di kamar
  INACTIVE              # Non-aktif / keluar
}
```

### Booking Model (NEW)
```prisma
model Booking {
  id              Int             @id @default(autoincrement())
  userId          Int
  kamarId         Int
  tanggalMasuk    DateTime
  durasiButlan    Int             @default(1)
  status          StatusBooking   @default(PENDING_APPROVAL)
  buktiPembayaran String?
  catatan         String?
  approvedBy      Int?            (admin who approved)
  approvedAt      DateTime?
  createdAt       DateTime        @default(now())
  updatedAt       DateTime        @updatedAt
  
  relations:
  - user: User @relation(fields: [userId], references: [id])
  - kamar: Kamar @relation(fields: [kamarId], references: [id])
  - approver: User? @relation("approver", fields: [approvedBy], references: [id])
}

enum StatusBooking {
  PENDING_APPROVAL  # Waiting for admin verification
  APPROVED          # Admin approved, user is active tenant
  REJECTED          # Admin rejected, user can rebook
  CANCELLED         # User cancelled booking
}
```

### Kamar Model (Updated)
```prisma
model Kamar {
  id         Int         @id @default(autoincrement())
  nomor      String      @unique
  harga      Int
  fasilitas  String?
  status     StatusKamar @default(KOSONG)
  createdAt  DateTime    @default(now())
  updatedAt  DateTime    @updatedAt  (NEW field)
  
  relations:
  - sewa: Sewa[]
  - booking: Booking[]  (NEW relation)
}
```

---

## API Endpoints

### Authentication (No auth required)
```
POST   /api/v1/user/register
POST   /api/v1/user/login
```

### User Profile (Auth required)
```
GET    /api/v1/user/profile         # Get current user
PUT    /api/v1/user/profile         # Update profile data
```

### Booking - User Routes (Auth + PENYEWA)
```
POST   /api/v1/booking              # Create booking (must be PROFILE_COMPLETE)
GET    /api/v1/booking/me           # Get user's bookings
```

### Booking - Admin Routes (Auth + ADMIN)
```
GET    /api/v1/booking              # List all PENDING_APPROVAL bookings
PUT    /api/v1/booking/:id/approve  # Approve & activate user
PUT    /api/v1/booking/:id/reject   # Reject & keep user PROFILE_COMPLETE
```

See [API_ENDPOINTS.md](API_ENDPOINTS.md) for complete request/response examples.

---

## Frontend Pages

### Authentication
- **Login.tsx** - Email/password login → JWT token saved
- **Register.tsx** - Register new account → Redirect to profile edit

### User Pages
- **DashboardPenyewa** - Home dashboard (list bookings, upcoming payments)
- **ProfilSaya** - View profile + status + all bookings
- **EditProfile** - Fill/update: noHp, noKtp, alamat (auto-completes status)
- **BookingWizard** - Book room (blocked if PENDING_DATA)
- **KamarSaya** - View assigned room details
- **Tagihan** - View invoices
- **RiwayatPembayaran** - Payment history
- **LaporanMasalah** - Report issues

### Admin Pages
- **DashboardAdmin** - Admin home
- **DataPenyewa** - Manage tenants
- **DataKamar** - Manage rooms
- **BookingApprovalDashboard** (NEW) - Approve/reject pending bookings
- **Pembayaran** - Payment management
- **Laporan** - Reports

---

## Services & Utilities

### Backend Services
```
userService
  - register(nama, email, password)
  - findByEmail(email)
  - verifyPassword(plaintext, hashed)
  - getUserById(id)
  - updateProfile(userId, {noHp, noKtp, alamat})
  - isProfileComplete(userId) → boolean

bookingService (NEW)
  - createBooking({userId, kamarId, tanggalMasuk, durasiButlan})
  - getUserBookings(userId)
  - getPendingBookings()
  - approveBooking(bookingId, adminId)
  - rejectBooking(bookingId)
```

### Frontend Services
```
authServices
  - register(nama, email, password)
  - login(email, password)
  - saveToken(token, user)
  - getToken() / getUser()
  - logout() / isAuthenticated()

userService (NEW)
  - getProfile()
  - updateProfile({noHp, noKtp, alamat})

bookingService (NEW)
  - createBooking({kamarId, tanggalMasuk, durasiButlan})
  - getUserBookings()
  - getPendingBookings() [admin]
  - approveBooking(bookingId) [admin]
  - rejectBooking(bookingId) [admin]
```

---

## Key Features Implemented

### ✅ User Status Tracking
- Automatic status progression: PENDING_DATA → PROFILE_COMPLETE → ACTIVE_TENANT
- Profile update auto-sets status when all 3 fields complete
- Status displayed with contextual UI (badges, action buttons)

### ✅ Booking Workflow
- User can only book if status is PROFILE_COMPLETE
- Booking created with PENDING_APPROVAL status (not active yet)
- Admin must explicitly approve for user to become ACTIVE_TENANT
- Admin can reject to let user try again (stays PROFILE_COMPLETE)

### ✅ Admin Approval Dashboard
- List all pending bookings
- Approve/reject with single click
- Automatic status updates on approval/rejection

### ✅ Security
- JWT authentication on all protected endpoints
- Password hashing with bcryptjs
- Role-based access control (ADMIN vs PENYEWA)
- Input validation with Zod schemas

### ✅ Type Safety
- Full TypeScript on backend & frontend
- Generated Prisma types
- Shared types between frontend/backend

---

## Setup & Development

### Backend Setup
```bash
cd api
pnpm install
npm run dev              # Start dev server on port 3000
npm run seed:kamar       # Seed sample rooms
npm run seed:admin       # Create admin user
```

### Frontend Setup
```bash
cd frontend
pnpm install
npm run dev              # Start dev server on port 5173
```

### Database
- Uses Prisma 8 with PostgreSQL
- Auto-migrate on first run
- All models in `api/src/prisma/contract.prisma`

---

## Testing

See [TESTING.md](TESTING.md) for:
- Full workflow walkthrough with curl commands
- API endpoint examples
- Testing checklist
- Manual test steps
- Troubleshooting guide

Quick test flow:
1. Register user → Status = PENDING_DATA
2. Update profile → Status = PROFILE_COMPLETE (auto)
3. Create booking → Booking = PENDING_APPROVAL
4. Admin approve → User = ACTIVE_TENANT, Booking = APPROVED

---

## TODO / Future Work

### High Priority
- [ ] Create tagihan (invoice) automatically when booking approved
- [ ] Payment processing endpoints
- [ ] Implement report/complaint system
- [ ] Email notifications on booking status changes
- [ ] Admin dashboard statistics & analytics

### Nice to Have
- [ ] Room image upload & gallery
- [ ] Availability calendar view
- [ ] Booking history & cancellation
- [ ] Tenant document upload (KTP, proof of payment)
- [ ] SMS notifications
- [ ] Multi-language support

### Optimization
- [ ] API rate limiting
- [ ] Caching layer (Redis)
- [ ] Database indexing
- [ ] Image optimization & CDN
- [ ] Error logging & monitoring

---

## Documentation Files

- **[API_ENDPOINTS.md](API_ENDPOINTS.md)** - Complete API reference
- **[TESTING.md](TESTING.md)** - Testing guide & workflow examples
- **[BACKEND_PLAN.md](BACKEND_PLAN.md)** - Backend architecture notes
- This file - Implementation overview

---

## Git Commits

Main implementation commits:
1. `setup backend untuk alur daftar + data diri + pesan kamar + admin approval`
2. `consolidate backend files ke api folder dengan booking workflow`
3. `connect frontend ke backend APIs dengan booking workflow`
4. `update profile & register pages untuk backend integration`
5. `add comprehensive testing documentation`

---

**Status**: Ready for end-to-end testing ✅

