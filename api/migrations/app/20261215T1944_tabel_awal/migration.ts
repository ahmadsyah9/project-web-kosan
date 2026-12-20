#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/d861d95374bfacf1294adf7dd9a8a79e52d5ea82b8aba6e1b32da53bd8e54304/contract';
import endContract from '../../snapshots/d861d95374bfacf1294adf7dd9a8a79e52d5ea82b8aba6e1b32da53bd8e54304/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/de0326a8209b6a1a2663b6c532079b8e86f21dae6728979fa9cb63826a867b5e/contract';
import startContract from '../../snapshots/de0326a8209b6a1a2663b6c532079b8e86f21dae6728979fa9cb63826a867b5e/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropTable({ schema: 'public', table: 'Post' }),
      this.dropColumn({ schema: 'public', table: 'User', column: 'name' }),
      this.dropColumn({ schema: 'public', table: 'User', column: 'updatedAt' }),
      this.dropColumn({ schema: 'public', table: 'User', column: 'username' }),
      this.createTable({
        schema: 'public',
        table: 'Kamar',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('fasilitas', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('harga', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('nomor', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('KOSONG'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('Kamar_status_check_bb52de9f', sql`"status" IN ('KOSONG', 'TERISI')`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'Pembayaran',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('jumlah', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('metode', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('PENDING'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('tagihanId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('tanggalBayar', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Pembayaran_metode_check_c7bc9b98',
            sql`"metode" IN ('TRANSFER_BANK', 'E_WALLET', 'QRIS', 'TUNAI')`,
          ),
          checkExpression(
            'Pembayaran_status_check_99f80fc8',
            sql`"status" IN ('PENDING', 'SUKSES', 'GAGAL')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'Sewa',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('kamarId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('AKTIF'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('tanggalMulai', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('tanggalSelesai', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('userId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('Sewa_status_check_d06a6460', sql`"status" IN ('AKTIF', 'SELESAI')`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'Tagihan',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('jatuhTempo', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('jenis', 'text', {
            notNull: true,
            default: lit('Sewa bulanan'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('jumlah', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('sewaId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('BELUM_LUNAS'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Tagihan_status_check_7bb7acad',
            sql`"status" IN ('BELUM_LUNAS', 'LUNAS')`,
          ),
        ],
      }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('alamat', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('noHp', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('noKtp', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('pekerjaan', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('role', 'text', {
          notNull: true,
          default: lit('PENYEWA'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'User',
        column: 'nama',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'User',
        column: 'password',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'Kamar',
        constraint: 'Kamar_nomor_key',
        columns: ['nomor'],
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'User',
        constraint: 'User_role_check_c8279f51',
        expression: sql`"role" IN ('ADMIN', 'PENYEWA')`,
      }),
      this.createIndex({
        schema: 'public',
        table: 'Pembayaran',
        index: 'Pembayaran_tagihanId_idx_b44c57d7',
        columns: ['tagihanId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Sewa',
        index: 'Sewa_kamarId_idx_48fc37d5',
        columns: ['kamarId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Sewa',
        index: 'Sewa_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Tagihan',
        index: 'Tagihan_sewaId_idx_94b14cb1',
        columns: ['sewaId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Pembayaran',
        foreignKey: {
          name: 'Pembayaran_tagihanId_fkey',
          columns: ['tagihanId'],
          references: { schema: 'public', table: 'Tagihan', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Sewa',
        foreignKey: {
          name: 'Sewa_kamarId_fkey',
          columns: ['kamarId'],
          references: { schema: 'public', table: 'Kamar', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Sewa',
        foreignKey: {
          name: 'Sewa_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Tagihan',
        foreignKey: {
          name: 'Tagihan_sewaId_fkey',
          columns: ['sewaId'],
          references: { schema: 'public', table: 'Sewa', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
