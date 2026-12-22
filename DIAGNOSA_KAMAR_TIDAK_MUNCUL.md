# 🔍 Diagnosa: Data Kamar Admin Tidak Muncul di Dashboard Penyewa

## Masalah
Admin menambah kamar melalui halaman **TambahKamar**, dan sistem menunjukkan "Kamar berhasil ditambahkan!", tetapi kamar **TIDAK MUNCUL** di dashboard penyewa ketika penyewa ingin pesan kamar.

## Root Cause (Akar Masalah)

### 1. **Status Kamar Harus KOSONG**
Sistem hanya menampilkan kamar dengan status `KOSONG` di halaman pemesanan (BookingWizard.tsx:79-82):

```javascript
const response = await api.get("/kamar");
const kamarData = response.data.data || [];
const availableKamar = kamarData.filter((kamar: KamarData) => kamar.status === "KOSONG");
```

### 2. **Semua Kamar Existing Punya Status TERISI**
Ketika ditest di endpoint `/api/v1/kamar`, hasil yang diperoleh:

```json
{
  "status": "success",
  "message": "Data kamar berhasil diambil",
  "data": [
    {
      "id": 1,
      "nomor": "101",
      "harga": 500000,
      "status": "TERISI",  // ← Semua TERISI!
      "fasilitas": "AC, WiFi"
    },
    {
      "id": 2,
      "nomor": "02",
      "harga": 500000,
      "status": "TERISI",  // ← Semua TERISI!
      "fasilitas": "kosong"
    }
    // ... lebih banyak
  ]
}
```

### 3. **Kapan Status Kamar Berubah TERISI?**
Di **sewaService.ts** (line 71-74), ketika booking APPROVED, sistem:
1. Membuat record `Sewa` 
2. **Mengubah status kamar menjadi TERISI** (selamanya!)

```typescript
// Update kamar status jadi TERISI
await db.orm.public.Kamar.where({ id: data.kamarId }).update({
  status: 'TERISI',
});
```

Masalahnya: Status kamar **tidak direset kembali ke KOSONG** ketika sewa berakhir atau dihapus.

## ✅ Solusi yang Sudah Diimplementasikan

### 1. **Method Reset Status Kamar**
Tambah method di `kamarService.ts`:

```typescript
// RESET all kamar status to KOSONG (utility method)
async resetAllKamarStatus(): Promise<number> {
  try {
    const kamarList = await db.orm.public.Kamar.all();
    let count = 0;
    for (const kamar of kamarList) {
      await db.orm.public.Kamar.where({ id: kamar.id }).update({
        status: 'KOSONG',
      });
      count++;
    }
    return count;
  } catch (error) {
    throw new AppError(500, 'Gagal reset status kamar');
  }
}
```

### 2. **Controller untuk Reset**
Tambah method di `kamarController.ts`:

```typescript
async resetAllKamarStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const count = await kamarService.resetAllKamarStatus();
    sendSuccess(res, 200, `${count} kamar berhasil di-reset ke KOSONG`, { count });
  } catch (error) {
    next(error);
  }
}
```

### 3. **Route untuk Reset**
Tambah endpoint di `kamarRoutes.ts`:

```typescript
// RESET all kamar status (utility/debug endpoint)
router.post('/reset/all-status', (req, res, next) =>
  kamarController.resetAllKamarStatus(req, res, next)
);
```

## 🚀 Cara Menggunakan Solusi

### Opsi 1: Reset Via API (Temporary Fix)
```bash
curl -X POST http://localhost:3000/api/v1/kamar/reset/all-status
```

Response:
```json
{
  "status": "success",
  "message": "5 kamar berhasil di-reset ke KOSONG",
  "data": { "count": 5 }
}
```

### Opsi 2: Long-term Fix (Rekomendasi)
Tambahkan logika untuk:

1. **Reset status kamar ke KOSONG saat sewa berakhir**
   - Modifikasi `sewaService.updateSewa()` untuk reset status saat `status` → `SELESAI`

2. **Tambah sistem "booking checkout"**
   - Buat endpoint untuk penyewa checkout/check-out
   - Reset status kamar saat checkout

3. **Admin dashboard untuk manage status kamar**
   - Tambah halaman di admin untuk melihat & edit status kamar secara manual

## 📋 File yang Dimodifikasi

1. **backend/src/services/kamarService.ts** - Tambah method `resetAllKamarStatus()`
2. **backend/src/controllers/kamarController.ts** - Tambah endpoint handler
3. **backend/src/routes/v1/kamarRoutes.ts** - Tambah route POST `/reset/all-status`

## 🎯 Next Steps

Setelah reset status kamar:

1. **Admin tambah kamar baru** → Status akan KOSONG (default)
2. **Penyewa bisa lihat & booking kamar** → Status harus KOSONG
3. **Admin approve booking** → Sewa dibuat, status jadi TERISI
4. **Sewa selesai/checkout** → Status kembali KOSONG (belum ada logik ini)

## ⚠️ Catatan Penting

- Endpoint reset `/kamar/reset/all-status` **tidak ada authentication** (untuk debug)
- Di production, tambahkan `authMiddleware` & `adminOnly` middleware
- Implementasi "checkout" logic masih diperlukan untuk long-term solution
