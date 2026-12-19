import { db } from '../prisma/db.js';
import { User } from '../types/index.js';
import { AppError } from '../middlewares/errorHandler.js';
import bcrypt from 'bcryptjs';

export class UserService {
  // REGISTER user baru
   async register(data: {
    nama: string;
    email: string;
    password: string;
    noHp?: string;
    alamat?: string;
  }): Promise<User> {
    try {
      // Cek email sudah terdaftar - perlu execute query dengan all()
      const existingUsers = await db.orm.public.User.where({
        email: data.email,
      }).all();
      
      console.log('Existing users:', existingUsers.length);

      if (existingUsers.length > 0) {
        throw new AppError(400, 'Email sudah terdaftar');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(data.password, 10);

      const user = await db.orm.public.User.create({
        nama: data.nama,
        email: data.email,
        password: hashedPassword,
        noHp: data.noHp || null,
        alamat: data.alamat || null,
        role: 'PENYEWA',
      });

      return user;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal registrasi user');
    }
  }

  // LOGIN - cari user by email
   async findByEmail(email: string): Promise<User | null> {
    try {
      const userArray = await db.orm.public.User.where({
        email,
      }).all();
      
      const user = userArray[0] || null;
      console.log('User data:', user);
      return user;
    } catch (error) {
      throw new AppError(500, 'Gagal mencari user');
    }
  }

  // Verify password
  async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  // GET user by ID
  async getUserById(id: number): Promise<User | null> {
    try {
      const userArray = await (db.orm.public.User.where({ id }) as any);
      const user: User | null = Array.isArray(userArray) ? userArray[0] : userArray;
      
      if (!user) {
        throw new AppError(404, 'User tidak ditemukan');
      }
      return user;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal mengambil data user');
    }
  }
}

export const userService = new UserService();