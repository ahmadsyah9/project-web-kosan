import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding 12 kamar...');

  for (let i = 1; i <= 12; i++) {
    await prisma.kamar.create({
      data: {
        nomor: String(i).padStart(2, '0'),
        harga: 500000,
        fasilitas: '',
        status: 'KOSONG',
      },
    });
  }

  console.log('✅ 12 kamar berhasil dibuat');
}

main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
