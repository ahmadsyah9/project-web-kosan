# CARA UPLOAD BUKTI PEMBAYARAN

## 🎯 TUJUAN
Agar pembayaran Anda muncul di dashboard admin untuk verifikasi, Anda HARUS upload bukti transfer.

---

## 📱 STEP 1: Buka Halaman Riwayat Pembayaran

### Lokasi Halaman
- **URL:** http://localhost:5173/dashboard (login sebagai User)
- **Menu:** Di sidebar atau dalam halaman dashboard, cari "Riwayat Pembayaran"
- **Atau:** Langsung ke http://localhost:5173/riwayat-pembayaran

### Yang Akan Anda Lihat
Pembayaran dengan status:
- Status Badge: **Kuning (Menunggu Verifikasi)**
- Nominal: **Rp [jumlah]**
- Metode: **Transfer Bank (VA)**

---

## 📸 STEP 2: Scroll dan Lihat Form Upload

Untuk setiap pembayaran yang status PENDING:

```
┌─────────────────────────────────────┐
│ Rp 1.500.000                       │
│ 23 Desember 2026                   │
│ 🟨 Menunggu Verifikasi             │
├─────────────────────────────────────┤
│ Upload Bukti Transfer              │ ← FORM INI
│                                     │
│ [Pilih File]  [Upload]             │
└─────────────────────────────────────┘
```

---

## 🖼️ STEP 3: Siapkan Bukti Transfer

**Bukti yang dibutuhkan:**
✅ Screenshot transfer bank (Lihat, BCA, Mandiri, dll)
✅ Foto slip transfer
✅ Format: JPG atau PNG
❌ Jangan: PDF, GIF, atau format lain

**Apa yang harus terlihat di bukti:**
- Nominal transfer (cocok dengan tagihan)
- Tanggal transfer
- Nama rekening tujuan
- Status "Berhasil" atau "Transfer Selesai"

---

## 📤 STEP 4: Upload Bukti

### Langkah-Langkah:

1. **Klik tombol "Pilih File"**
   ```
   Input: type="file" accept="image/*"
   ```
   - Muncul dialog pilih file
   - Cari file bukti transfer Anda
   - Klik "Buka" / "Select"

2. **Klik tombol "Upload"**
   ```
   Button: class="bg-blue-600 text-white"
   ```
   - Upload dimulai
   - Tunggu loading selesai
   - Alert: "Bukti transfer berhasil diupload!"

3. **Verifikasi Status Berubah**
   - Halaman otomatis refresh
   - Status PENDING → "Menunggu Verifikasi Admin" (tetap kuning)
   - Bukti transfer terlihat di bawah form upload

---

## ✅ STEP 5: Tunggu Admin Verifikasi

### Yang Terjadi Setelah Upload:

**1. Database Update:**
```
Status: PENDING → MENUNGGU_VERIFIKASI
buktiTransfer: "data:image/jpeg;base64,..." ← Bukti disimpan
```

**2. Admin Lihat:**
- Admin dashboard → "Validasi Pembayaran"
- Pembayaran Anda muncul di sini
- Admin bisa lihat bukti transfer

**3. Admin Action:**
- ✅ **Setujui** → Pembayaran LUNAS, Tagihan LUNAS
- ❌ **Tolak** → Pembayaran GAGAL, ada catatan alasan

---

## 🔍 TROUBLESHOOTING

### Pembayaran tidak ada di halaman?
1. Refresh halaman (F5)
2. Lihat di menu "Tagihan" → Scroll ke bawah "Riwayat Pembayaran"
3. Filter: Semua / PENDING / Menunggu Verifikasi

### Upload gagal?
- Pastikan file < 5MB
- Format file: JPG atau PNG (bukan PDF)
- Internet connection stabil
- Coba lagi setelah beberapa detik

### Sudah upload tapi tidak muncul di admin?
- Admin dashboard perlu di-refresh
- Admin dashboard auto-update setiap 20 detik
- Tunggu max 1 menit

### Status tidak berubah setelah upload?
- Refresh halaman user (F5)
- Coba logout - login lagi
- Clear browser cache (Ctrl+Shift+Delete)

---

## 🔄 FLOW LENGKAP

```
USER SIDE:
├─ Login
├─ Buka Riwayat Pembayaran
├─ Lihat Pembayaran PENDING
├─ Upload Bukti Transfer
└─ Status berubah: MENUNGGU_VERIFIKASI

↓↓↓ DATABASE ↓↓↓

ADMIN SIDE:
├─ Login
├─ Buka Validasi Pembayaran
├─ Pembayaran MUNCUL ← Filter berhasil
├─ Lihat Bukti Transfer
├─ Setujui / Tolak
└─ Status: SUKSES / GAGAL

↓↓↓ HASIL ↓↓↓

USER SIDE:
├─ Tagihan Status: LUNAS ✅
└─ Payment History: SUKSES / DITOLAK
```

---

## 📋 CHECKLIST SEBELUM UPLOAD

- [ ] Saya punya bukti transfer (screenshot/foto)
- [ ] Bukti format JPG atau PNG
- [ ] Nominal di bukti = nominal tagihan
- [ ] Status transfer = "Berhasil"
- [ ] Semua data terlihat jelas
- [ ] File size < 5MB

---

## 💡 CATATAN PENTING

✅ **Harus ada bukti** agar admin bisa verifikasi
✅ **Otomatis update** setelah upload sukses
✅ **Admin akan notifikasi** jika pembayaran di-approve
✅ **Tagihan otomatis LUNAS** setelah admin approve

❌ **JANGAN lupa upload** - tanpa bukti = admin tidak bisa verifikasi
❌ **JANGAN pakai kartu kredit** - hanya transfer bank/VA
❌ **JANGAN close browser** saat upload - tunggu sampai selesai

---

## 🆘 HUBUNGI ADMIN

Jika ada masalah, hubungi admin:
- 📧 Email: admin@kosan.com
- 📱 WhatsApp: [nomor admin]
- 🕐 Jam kerja: Senin-Jumat 09:00-17:00

---

**Versi:** 1.0
**Update:** 23 Desember 2026
**Status:** PRODUCTION
