# Debug: Pembayaran Tidak Masuk ke Admin - Langkah Perbaikan

## Status Saat Ini

Berdasarkan debug endpoint `/api/v1/pembayaran/debug/all`:

```
Total Pembayaran: 3
├─ PENDING: 3
├─ MENUNGGU_VERIFIKASI: 0
├─ SUKSES: 0
├─ GAGAL: 0
└─ Dengan Bukti Transfer: 0
```

**Kesimpulan: Semua pembayaran masih status PENDING dan TIDAK ADA bukti transfer yang di-upload.**

## Masalah

Filter di admin dashboard mencari pembayaran dengan:
```typescript
p.status === 'MENUNGGU_VERIFIKASI' OR (p.status === 'PENDING' AND p.buktiTransfer)
```

Karena tidak ada `buktiTransfer`, maka filter tidak ketemu pembayaran apapun!

## Solusi: User HARUS Upload Bukti Transfer

### Langkah 1: User Buka Halaman "Riwayat Pembayaran"

1. Login sebagai User
2. Buka Dashboard User
3. Klik menu "Riwayat Pembayaran" (atau "Tagihan" → Scroll ke "Riwayat Pembayaran")

### Langkah 2: Lihat Pembayaran Status PENDING

Di halaman Riwayat Pembayaran akan terlihat:
- Pembayaran ID 1, 2, atau 3
- Status: "Menunggu Verifikasi" (kuning)
- Status PENDING tanpa bukti transfer

### Langkah 3: Upload Bukti Transfer

Untuk pembayaran status PENDING yang belum ada bukti:

1. Scroll ke bawah dan lihat form "Upload Bukti Transfer"
2. Klik "Pilih File" 
3. Upload screenshot/foto bukti transfer (format: JPG, PNG)
4. Klik tombol "Upload"

**PENTING:** Setelah upload, status otomatis berubah menjadi:
- Di database: `MENUNGGU_VERIFIKASI`
- Di halaman user: "Menunggu Verifikasi Admin"

### Langkah 4: Admin Lihat Pembayaran Masuk

Setelah user upload bukti:

1. Login sebagai Admin
2. Buka "Validasi Pembayaran"
3. Pembayaran sudah muncul di sini
4. Admin bisa approve atau reject

## Testing Flow

### Test 1: Upload Bukti dari User

1. **User login** → Buka Riwayat Pembayaran
2. **Lihat pembayaran PENDING** → Status kuning "Menunggu Verifikasi"
3. **Upload bukti** → Pilih file → Klik Upload
4. **Verifikasi perubahan**:
   - Halaman user: Status berubah menjadi "Menunggu Verifikasi Admin"
   - Database: Status berubah ke `MENUNGGU_VERIFIKASI`

### Test 2: Admin Lihat & Approve

1. **Admin login** → Buka "Validasi Pembayaran"
2. **Pembayaran sudah muncul** (setelah user upload bukti)
3. **Klik "Detail"** → Lihat bukti transfer
4. **Klik "Setujui Pembayaran"** 
5. **Verifikasi**:
   - Pembayaran hilang dari daftar verifikasi
   - User tagihan status berubah LUNAS
   - Admin bisa lihat di halaman "Pembayaran" → "Verified"

## Debug Commands

### Lihat semua pembayaran + status:
```bash
curl http://localhost:3000/api/v1/pembayaran/debug/all
```

**Output:**
```json
{
  "status": "success",
  "data": {
    "stats": {
      "totalPembayaran": 3,
      "byStatus": {
        "PENDING": 3,
        "MENUNGGU_VERIFIKASI": 0,
        "SUKSES": 0,
        "GAGAL": 0
      },
      "withBukti": 0,
      "pendingVerifikasiFilter": 0
    },
    "pembayaran": [...]
  }
}
```

**Interpretasi:**
- `withBukti: 0` = Belum ada yang upload bukti
- `pendingVerifikasiFilter: 0` = Filter admin tidak ada hasil

Setelah user upload bukti, akan berubah menjadi:
```json
{
  "withBukti": 1,
  "pendingVerifikasiFilter": 1,
  "byStatus": {
    "PENDING": 2,
    "MENUNGGU_VERIFIKASI": 1
  }
}
```

## Flow Diagram

```
┌─────────────────────────────────┐
│ USER: Riwayat Pembayaran        │
│ Status: PENDING (tidak ada bukti)│
└──────────────┬──────────────────┘
               │
               ├─→ Upload Bukti Transfer
               │
               ▼
┌──────────────────────────────────┐
│ Database Updated:                 │
│ status: MENUNGGU_VERIFIKASI      │
│ buktiTransfer: "data:image/..."  │
└──────────────┬───────────────────┘
               │
               ├─→ Trigger: Filter berhasil
               │
               ▼
┌──────────────────────────────────┐
│ ADMIN: Validasi Pembayaran       │
│ Pembayaran MUNCUL untuk verifikasi│
└──────────────┬───────────────────┘
               │
               ├─→ Click "Setujui"
               │
               ▼
┌──────────────────────────────────┐
│ Database Updated:                 │
│ status: SUKSES                   │
│ Tagihan: LUNAS                   │
└──────────────────────────────────┘
```

## Checklist

- [ ] User buka Riwayat Pembayaran
- [ ] User lihat pembayaran PENDING
- [ ] User upload bukti transfer (JPG/PNG)
- [ ] Admin lihat pembayaran muncul di Validasi Pembayaran
- [ ] Admin approve pembayaran
- [ ] Pembayaran status berubah SUKSES
- [ ] Tagihan user status berubah LUNAS
