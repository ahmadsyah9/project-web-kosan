# TESTING PEMBAYARAN - STEP BY STEP

## 🧪 TEST PLAN

Verifikasi bahwa flow pembayaran dari user → admin bekerja dengan baik.

---

## TEST 1️⃣: USER LOGIN & LIHAT RIWAYAT PEMBAYARAN

### Pre-requisite
- Backend running di http://localhost:3000
- Frontend running di http://localhost:5173
- User sudah membuat minimal 1 pembayaran (status PENDING)

### Steps

1. **Buka browser** → http://localhost:5173
2. **Login sebagai User**
   - Email: user@example.com (atau akun yang punya pembayaran PENDING)
   - Password: (sesuai database)
3. **Navigate ke halaman** "Riwayat Pembayaran"
   - Menu: Dashboard → Riwayat Pembayaran
   - Atau URL: http://localhost:5173/riwayat-pembayaran
4. **Verifikasi tampilan**
   - ✅ Ada minimal 1 pembayaran
   - ✅ Status: "Menunggu Verifikasi" (badge kuning)
   - ✅ Nominal: Rp [amount]
   - ✅ Metode: "Transfer Bank (VA)"

### Expected Result
```
┌─────────────────────────────────────┐
│ Riwayat Pembayaran                   │
├─────────────────────────────────────┤
│                                      │
│ Rp 1.500.000                         │
│ 23 Desember 2026                     │
│ 🟨 Menunggu Verifikasi              │
│                                      │
│ [Upload Bukti Transfer]              │
│ [Pilih File] [Upload]                │
│                                      │
└─────────────────────────────────────┘
```

---

## TEST 2️⃣: USER UPLOAD BUKTI TRANSFER

### Setup
- Siapkan file bukti transfer (JPG/PNG)
  - Bisa screenshot transfer bank
  - Atau foto slip ATM
  - Size < 5MB

### Steps

1. **Di halaman Riwayat Pembayaran**
   - Lihat pembayaran PENDING
   - Scroll ke bawah
   - Lihat form "Upload Bukti Transfer"

2. **Pilih file**
   - Klik tombol "Pilih File"
   - Browser dialog muncul
   - Pilih file bukti transfer
   - Klik "Buka"

3. **Upload file**
   - Klik tombol "Upload"
   - Loading spinner muncul
   - Tunggu ~3-5 detik

4. **Verifikasi sukses**
   - Alert muncul: "Bukti transfer berhasil diupload!"
   - Klik OK
   - Halaman otomatis refresh
   - Form upload hilang
   - Bukti preview tampil (gambar)

### Expected Result

**Before Upload:**
```
Status: PENDING
No File
├─ [Pilih File] [Upload] ← Tombol aktif
└─ No Preview
```

**After Upload:**
```
Status: MENUNGGU_VERIFIKASI (berubah!)
With File
├─ [Image Preview] ← Gambar bukti terlihat
└─ [Download] ← Tombol download tersedia
```

### Verification Command
```bash
# Check dalam database
curl http://localhost:3000/api/v1/pembayaran/debug/all

# Lihat result:
{
  "withBukti": 1,                 ← NAIK dari 0
  "pendingVerifikasiFilter": 1,   ← NAIK dari 0
  "byStatus": {
    "PENDING": 2,                 ← TURUN dari 3
    "MENUNGGU_VERIFIKASI": 1      ← NAIK dari 0
  }
}
```

---

## TEST 3️⃣: ADMIN LOGIN & LIHAT PEMBAYARAN

### Steps

1. **Logout user**
   - Click menu (profile icon)
   - Click "Logout"

2. **Login sebagai Admin**
   - Email: admin@example.com
   - Password: (sesuai database)

3. **Navigate ke**
   - Menu: Validasi Pembayaran
   - Atau URL: http://localhost:5173/admin/pembayaran-validasi

4. **Verifikasi tampilan**
   - ✅ Pembayaran yang user upload tadi **MUNCUL**
   - ✅ Count menunjukkan "1 pembayaran menunggu verifikasi"
   - ✅ Lihat detail: ID transaksi, nominal, tanggal
   - ✅ Lihat bukti: Klik "Detail" → Preview gambar bukti

### Expected Result
```
┌─────────────────────────────────────┐
│ Verifikasi Pembayaran                │
│ 1 pembayaran menunggu verifikasi     │
├─────────────────────────────────────┤
│                                      │
│ ID Transaksi: #1                     │
│ Nominal: Rp 1.500.000                │
│ Metode: Transfer Bank                │
│ Tanggal: 23 Desember 2026            │
│ Status: 🟨 Menunggu                  │
│                                      │
│ [Detail] ← Expandable                │
│                                      │
└─────────────────────────────────────┘
```

---

## TEST 4️⃣: ADMIN LIHAT BUKTI TRANSFER

### Steps

1. **Klik tombol "Detail"** pembayaran
   - Section membuka (expand)
   - Form hidden → Visible

2. **Lihat bukti transfer**
   - Preview gambar: Lihat screenshot/foto bukti
   - Tombol: "Lihat Gambar (Klik untuk memperbesar)"
   - Tombol: "Download"

3. **Verifikasi bukti**
   - ✅ Nominal cocok dengan pembayaran
   - ✅ Tanggal transfer terlihat
   - ✅ Status transfer "Berhasil"
   - ✅ Semua data jelas terlihat

### Expected Result
```
┌─────────────────────────────────────┐
│ Bukti Transfer:                      │
│                                      │
│ [Preview gambar bukti transfer]      │
│ [Max height 256px, bisa scroll]      │
│                                      │
│ [👁 Lihat Gambar] [⬇ Download]     │
│                                      │
└─────────────────────────────────────┘
```

---

## TEST 5️⃣: ADMIN APPROVE PEMBAYARAN

### Steps

1. **Di halaman Detail pembayaran**
   - Lihat 2 tombol: "Setujui Pembayaran" (hijau), "Tolak Pembayaran" (merah)

2. **Klik "Setujui Pembayaran"**
   - Confirm dialog: "Setujui pembayaran ini?"
   - Klik "OK"

3. **Verifikasi approval**
   - Alert: "Pembayaran berhasil di-setujui!"
   - Klik OK
   - Halaman otomatis refresh
   - Pembayaran hilang dari daftar verifikasi
   - Count berkurang: "0 pembayaran menunggu verifikasi"

### Expected Result
```
Before: 1 pembayaran menunggu verifikasi
After:  0 pembayaran menunggu verifikasi
```

### Verification
```bash
# Check database
curl http://localhost:3000/api/v1/pembayaran/debug/all

# Result:
{
  "byStatus": {
    "PENDING": 2,
    "MENUNGGU_VERIFIKASI": 0,  ← Kembali 0
    "SUKSES": 1                 ← NAIK dari 0
  }
}
```

---

## TEST 6️⃣: USER LIHAT TAGIHAN LUNAS

### Steps

1. **Logout admin** → Login user
2. **Navigate ke** "Tagihan Saya"
   - Menu: Dashboard → Tagihan
   - Atau URL: http://localhost:5173/tagihan

3. **Lihat pembayaran yang di-approve**
   - Status: "LUNAS" (badge hijau)
   - Bukan "Belum Bayar" lagi

4. **Scroll ke Riwayat Pembayaran**
   - Pembayaran status: "SUKSES" atau "Lunas"
   - Badge: Hijau ✅

### Expected Result
```
┌─────────────────────────────────────┐
│ Tagihan Saya                         │
├─────────────────────────────────────┤
│ Jenis: Tagihan Sewa                  │
│ Nominal: Rp 1.500.000                │
│ Jatuh Tempo: 23 Desember 2026        │
│ Status: 🟩 LUNAS ← BERUBAH!          │
└─────────────────────────────────────┘
```

---

## 📋 TEST CHECKLIST

### Pembayaran Created ✅
- [ ] Pembayaran status PENDING di database
- [ ] buktiTransfer = NULL
- [ ] Admin dashboard kosong

### User Upload Bukti ✅
- [ ] File dipilih dengan benar
- [ ] Upload sukses
- [ ] Status berubah MENUNGGU_VERIFIKASI
- [ ] Admin dashboard berubah (dari 0 → 1)

### Admin Lihat & Approve ✅
- [ ] Pembayaran muncul di admin dashboard
- [ ] Admin bisa lihat bukti
- [ ] Admin klik "Setujui"
- [ ] Status berubah SUKSES
- [ ] Admin dashboard kembali kosong

### User Lihat Result ✅
- [ ] Tagihan status berubah LUNAS
- [ ] Pembayaran status SUKSES
- [ ] No more pending payments

---

## 🐛 TROUBLESHOOTING

### Admin dashboard masih kosong setelah user upload?
1. Refresh halaman admin (F5)
2. Tunggu 20 detik (auto-refresh)
3. Clear cache: Ctrl+Shift+Delete
4. Check debug: curl http://localhost:3000/api/v1/pembayaran/debug/all
5. Lihat `pendingVerifikasiFilter` nilai = berapa?
   - Jika 0: Berarti user belum upload atau belum ada bukti
   - Jika > 0: Berarti pembayaran ada, coba refresh admin

### Upload gagal?
1. Check file size < 5MB
2. Format harus JPG/PNG (bukan PDF)
3. Check console error: F12 → Console
4. Check network: F12 → Network → Lihat request PUT /bukti
5. Response status = 200 atau error?

### Status tidak berubah?
1. Refresh halaman (F5)
2. Clear cache (Ctrl+Shift+Delete)
3. Logout - Login lagi
4. Check browser console: F12 → Console → ada error?
5. Check server logs: Backend output ada error?

---

## 📊 SUCCESS METRICS

✅ **Full Flow Success Jika:**
1. User bisa upload bukti transfer
2. Pembayaran otomatis status MENUNGGU_VERIFIKASI
3. Admin lihat pembayaran muncul
4. Admin bisa approve/reject
5. Status berubah SUKSES/GAGAL
6. Tagihan user otomatis LUNAS

---

**Expected Duration:** ~10 menit per test cycle
**Browser:** Chrome, Firefox, Safari (semua bisa)
**Device:** Desktop (responsive design bisa di test kemudian)

✨ **HAPPY TESTING!** ✨
