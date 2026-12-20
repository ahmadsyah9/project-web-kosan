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

  // UPDATE PROFILE - isi data diri (noHp, noKtp, alamat)
  async updateProfile(
    userId: number,
    data: {
      noHp?: string;
      noKtp?: string;
      alamat?: string;
    }
  ): Promise<User> {
    try {
      const user = await db.orm.public.User.where({ id: userId }).one();

      if (!user) {
        throw new AppError(404, 'User tidak ditemukan');
      }

      // Update dengan data yang ada + data baru
      const updated = await db.orm.public.User.update({
        where: { id: userId },
        data: {
          noHp: data.noHp !== undefined ? data.noHp : user.noHp,
          noKtp: data.noKtp !== undefined ? data.noKtp : user.noKtp,
          alamat: data.alamat !== undefined ? data.alamat : user.alamat,
          // Auto set status ke PROFILE_COMPLETE jika semua data terisi
          status:
            data.noHp && data.noKtp && data.alamat ? 'PROFILE_COMPLETE' : user.status,
        },
      });

      return updated;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal update profile');
    }
  }

  // GET user by ID dengan full data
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

  // Check if user profile is complete
  async isProfileComplete(userId: number): Promise<boolean> {
    try {
      const user = await this.getUserById(userId);
      return user?.status === 'PROFILE_COMPLETE' || user?.status === 'ACTIVE_TENANT';
    } catch {
      return false;
    }
  }
}

export const userService = new UserService();