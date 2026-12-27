import { db } from '../prisma/db.js';
import { tagihanService } from './tagihanService.js';

function dueForMonth(sewa: { tanggalMulai: Date | string }, monthOffset: number): Date {
  const tanggalMulai = new Date(sewa.tanggalMulai);
  const now = new Date();
  const targetYear = now.getFullYear();
  const targetMonth = now.getMonth() + monthOffset;
  const lastDay = new Date(targetYear, targetMonth + 1, 0).getDate();
  return new Date(
    targetYear,
    targetMonth,
    Math.min(tanggalMulai.getDate(), lastDay),
    0,
    0,
    0,
    0
  );
}

export class AutomaticTagihanService {
  async processMonthlyTagihan(): Promise<number> {
    const sewas = await db.orm.public.Sewa.all();
    const activeSewas = sewas.filter((sewa) => sewa.status === 'AKTIF');
    let created = 0;

    for (const sewa of activeSewas) {
      const tanggalSelesai = new Date(sewa.tanggalSelesai);
      if (tanggalSelesai < new Date()) continue;
      const kamarArray = await (db.orm.public.Kamar.where({ id: sewa.kamarId }) as any).all();
      const kamar = Array.isArray(kamarArray) ? kamarArray[0] : kamarArray;
      if (!kamar) continue;

      const tagihanArray = await (
        db.orm.public.Tagihan.where({ sewaId: sewa.id }) as any
      ).all();
      const tagihans = Array.isArray(tagihanArray) ? tagihanArray : [tagihanArray];
      const validTagihans = tagihans.filter((tagihan) => tagihan);

      if (validTagihans.length === 0) {
        const targetDue = dueForMonth(sewa, 0);
        if (targetDue <= tanggalSelesai) {
          await tagihanService.createTagihan({
            sewaId: sewa.id,
            jenis: 'SEWA_KAMAR',
            jumlah: kamar.harga,
            jatuhTempo: targetDue,
          });
          created++;
        }
      }
    }

    return created;
  }
}

export const automaticTagihanService = new AutomaticTagihanService();
