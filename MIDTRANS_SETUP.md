# Midtrans Payment Integration Guide

## Deskripsi
Sistem pembayaran terintegrasi dengan Midtrans untuk memproses pembayaran tagihan sewa melalui Virtual Account (VA) transfer.

## Setup Backend

### 1. Environment Variables
Tambahkan ke file `.env` di folder `backend/`:

```env
MIDTRANS_SERVER_KEY=SB-Mid-server-vf3ABSBGBj.zdykSK.v_Rqtl
MIDTRANS_IS_PRODUCTION=false
```

**Catatan:** 
- Jangan pernah commit file `.env` ke git (sudah ada di `.gitignore`)
- Server Key tersimpan aman di environment variable saja
- Mode sandbox (`false`) untuk testing, ubah ke `true` untuk production

### 2. Komponen Backend

#### MidtransService (`backend/src/services/midtransService.ts`)
Menangani semua operasi pembayaran Midtrans:

- `createVAPayment(details)` - Buat VA dan generate Snap token
- `getTransactionStatus(transactionId)` - Cek status transaksi
- `handleCallback(notification)` - Proses webhook callback
- `verifySignature(...)` - Verifikasi signature webhook

#### PembayaranController Update
Endpoint `POST /api/v1/pembayaran`:
- Buat pembayaran record di database
- Generate Midtrans Snap token
- Return response dengan `snapToken` untuk UI

Webhook endpoint `POST /api/v1/pembayaran/webhook/midtrans`:
- Verifikasi signature dari Midtrans
- Update status pembayaran berdasarkan notifikasi
- Auto-update tagihan ke LUNAS saat pembayaran SUKSES

### 3. Jalankan Backend
```bash
cd backend
npm run dev
# Server berjalan di http://localhost:3000
```

## Setup Frontend

### 1. Midtrans Snap Script
Sudah ditambahkan ke `frontend/index.html`:
```html
<script src="https://app.sandbox.midtrans.com/snap/snap.js"></script>
```

Untuk production, ubah URL ke: `https://app.midtrans.com/snap/snap.js`

### 2. Komponen Frontend

#### Tagihan Page (`frontend/src/pages/user/Tagihan.tsx`)
- Tampilkan daftar tagihan dengan status (LUNAS/BELUM_LUNAS)
- Modal pembayaran dengan input jumlah (minimum = jumlah tagihan)
- Trigger Midtrans Snap saat user klik tombol "Bayar"
- Handle callback dari Snap (success/pending/error/close)

#### tagihanService Update
- `createPembayaran()` sekarang return full response dengan `snapToken`

### 3. Jalankan Frontend
```bash
cd frontend
npm run dev
# Server berjalan di http://localhost:5175
# (atau port lain jika port tersebut sudah terpakai)
```

## Flow Pembayaran

### Diagram Flow
```
Tenant                          Frontend                Backend                  Midtrans
  |                                |                        |                        |
  |-- Lihat Tagihan BELUM_LUNAS --->|                        |                        |
  |                                |                        |                        |
  |-- Input Jumlah + Klik Bayar --->|                        |                        |
  |                                |-- POST /pembayaran ---->|                        |
  |                                |                        |-- Create VA ----------->|
  |                                |<-- snapToken, URL ------|<-- Return Token -------|
  |                                |                        |                        |
  |<-- Tampil Snap Modal -----------|                        |                        |
  |                                |                        |                        |
  |-- Input VA / Transfer ---------->|                        |                        |
  |                   (di popup Midtrans)                    |                        |
  |                                |                        |<-- Webhook: Payment OK-|
  |                                |<-- Update Status -------|                        |
  |                                |                        |                        |
  |<-- Success Notification --------|                        |                        |
  |-- Tagihan berubah LUNAS ------->|                        |                        |
```

### Step-by-Step

1. **Tenant melihat Tagihan**
   - GET `/api/v1/tagihan/my-tagihan` → ambil daftar tagihan

2. **Tenant klik tombol "Bayar"**
   - Modal membuka dengan detail tagihan
   - Input jumlah pembayaran (minimal sama dengan tagihan)

3. **Kirim ke Backend**
   - POST `/api/v1/pembayaran` dengan:
     ```json
     {
       "tagihanId": 1,
       "jumlah": 500000,
       "metode": "TRANSFER_BANK"
     }
     ```

4. **Backend Buat VA di Midtrans**
   - MidtransService.createVAPayment() dipanggil
   - Midtrans membuat Virtual Account unik
   - Return Snap token dan redirect URL

5. **Frontend Tampilkan Snap Modal**
   - `window.snap.pay(snapToken, {...})` dipanggil
   - Tenant bisa pilih metode pembayaran (default VA)
   - Tenant transfer ke VA yang diberikan

6. **Midtrans Proses Pembayaran**
   - Saat ada transfer ke VA, Midtrans notifikasi backend
   - POST `/api/v1/pembayaran/webhook/midtrans` dipanggil

7. **Backend Update Status**
   - Verifikasi signature webhook
   - Update pembayaran status → SUKSES
   - Update tagihan status → LUNAS

8. **Frontend Tampilkan Konfirmasi**
   - Modal close
   - Polling tagihan refresh setiap 15 detik
   - Tagihan tampil LUNAS

## Testing

### 1. Create Test Tenant
```bash
curl -X POST http://localhost:3000/api/v1/user/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "tenant1@example.com",
    "password": "password123",
    "nama": "Tenant 1",
    "role": "TENANT"
  }'
```

### 2. Login ke Frontend
- URL: http://localhost:5175
- Email: tenant1@example.com
- Password: password123

### 3. Navigate ke Tagihan
- Klik menu "Tagihan"
- Jika sudah ada tagihan, akan tampil daftar

### 4. Test Payment (Sandbox Mode)
- Klik tombol "Bayar" pada tagihan
- Snap popup akan terbuka
- Gunakan kartu test Midtrans:
  - **Kartu**: 4111111111111111
  - **Exp**: 12/25
  - **CVV**: 123

Untuk test VA transfer, gunakan nomor rekening test dari Midtrans.

## Status Pembayaran

| Status | Arti |
|--------|------|
| PENDING | Menunggu pembayaran |
| SUKSES | Pembayaran berhasil |
| GAGAL | Pembayaran gagal |

## Environment untuk Production

Saat deploy ke production, ubah `.env`:

```env
MIDTRANS_SERVER_KEY=<production-server-key>
MIDTRANS_IS_PRODUCTION=true
FRONTEND_URL=https://your-domain.com
```

Dan update Snap script di `frontend/index.html`:
```html
<script src="https://app.midtrans.com/snap/snap.js"></script>
```

## Troubleshooting

### Error: "Hanya metode TRANSFER_BANK yang didukung"
- Pastikan `metode` di request adalah `"TRANSFER_BANK"`
- Sistem sekarang hanya support VA via Midtrans

### Error: "Invalid signature"
- Verifikasi `MIDTRANS_SERVER_KEY` di `.env` sudah benar
- Webhook mungkin dari sumber yang tidak valid

### Snap tidak muncul
- Cek browser console untuk error
- Pastikan Midtrans Snap script sudah loaded di `index.html`
- Verifikasi `snapToken` di response API tidak kosong

### Tagihan tidak update ke LUNAS
- Webhook mungkin tidak terproses (check backend logs)
- Verifikasi Midtrans webhook URL sudah setting di dashboard Midtrans
- Polling setiap 15 detik, tunggu hingga tagihan refresh

## Referensi

- **Midtrans Documentation**: https://docs.midtrans.com/
- **Snap Integration**: https://docs.midtrans.com/en/snap/overview
- **Virtual Account**: https://docs.midtrans.com/en/core-api/bank-transfer
