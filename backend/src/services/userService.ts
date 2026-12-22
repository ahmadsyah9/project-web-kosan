import { db } from '../prisma/db.js';
import { User } from '../types/index.js';
import { AppError } from '../middlewares/errorHandler.js';
import bcrypt from 'bcryptjs';

export class UserService {
  // GET all users (admin only)
  async getAllUsers(): Promise<User[]> {
    try {
      const users = await db.orm.public.User.all();
      return users;
    } catch (error) {
      console.error('Get all users error:', error);
      throw new AppError(500, 'Gagal mengambil data user');
    }
  }

  // REGISTER user baru
   async register(data: {
    nama: string;
    email: string;
    password: string;
    noHp?: string;
    alamat?: string;
  }): Promise<User> {
    try {
      // Cek email sudah terdaftar
      const existingUsers = await (db.orm.public.User.where({
        email: data.email,
      }) as any).all();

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
        status: 'PENDING_DATA',
      });

      return user;
    } catch (error) {
      if (error instanceof AppError) throw error;
      console.error('Register error:', error);
      throw new AppError(500, 'Gagal registrasi user');
    }
  }

  // LOGIN - cari user by email
   async findByEmail(email: string): Promise<User | null> {
    try {
      const userArray = await (db.orm.public.User.where({
        email,
      }) as any).all();

      const user = userArray[0] || null;
      console.log('User data:', user);
      return user;
    } catch (error) {
      console.error('Find user error:', error);
      throw new AppError(500, 'Gagal mencari user');
    }
  }

  // Verify password
  async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  // UPDATE PROFILE - isi data diri (nama, noHp, noKtp, alamat)
  async updateProfile(
    userId: number,
    data: {
      nama?: string;
      noHp?: string;
      noKtp?: string;
      alamat?: string;
    }
  ): Promise<User> {
    try {
      const userArray = await (db.orm.public.User.where({ id: userId }) as any).all();
      const user = userArray[0];

      if (!user) {
        throw new AppError(404, 'User tidak ditemukan');
      }

      // Build update data - hanya include fields yang ada
      const updateData: any = {};
      if (data.nama !== undefined) updateData.nama = data.nama;
      if (data.noHp !== undefined) updateData.noHp = data.noHp;
      if (data.noKtp !== undefined) updateData.noKtp = data.noKtp;
      if (data.alamat !== undefined) updateData.alamat = data.alamat;

      // Auto set status ke PROFILE_COMPLETE jika semua data terisi
      const allFieldsFilled =
        (data.nama || user.nama) &&
        (data.noHp || user.noHp) &&
        (data.noKtp || user.noKtp) &&
        (data.alamat || user.alamat);

      if (allFieldsFilled && user.status === 'PENDING_DATA') {
        updateData.status = 'PROFILE_COMPLETE';
      }

      // Update menggunakan syntax yang benar
      await db.orm.public.User.where({ id: userId }).update(updateData);

      // Return updated user
      const updatedArray = await (db.orm.public.User.where({ id: userId }) as any).all();
      return updatedArray[0];
    } catch (error) {
      if (error instanceof AppError) throw error;
      console.error('Update profile error:', error);
      throw new AppError(500, 'Gagal update profile');
    }
  }

  // GET user by ID dengan full data
  async getUserById(id: number): Promise<User | null> {
    try {
      const userArray = await (db.orm.public.User.where({ id }) as any).all();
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

  // UPDATE user role (admin only)
  async updateUserRole(userId: number, role: 'ADMIN' | 'PENYEWA'): Promise<User> {
    try {
      const userArray = await (db.orm.public.User.where({ id: userId }) as any).all();
      const user = Array.isArray(userArray) ? userArray[0] : userArray;

      if (!user) {
        throw new AppError(404, 'User tidak ditemukan');
      }

      await db.orm.public.User.where({ id: userId }).update({ role });

      const updatedArray = await (db.orm.public.User.where({ id: userId }) as any).all();
      return Array.isArray(updatedArray) ? updatedArray[0] : updatedArray;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal update role user');
    }
  }

  // DELETE user (admin only) - akan cascade delete related records
  async deleteUser(userId: number): Promise<void> {
    try {
      const userArray = await (db.orm.public.User.where({ id: userId }) as any).all();
      const user = Array.isArray(userArray) ? userArray[0] : userArray;

      if (!user) {
        throw new AppError(404, 'User tidak ditemukan');
      }

      // Jangan boleh delete admin
      if (user.role === 'ADMIN') {
        throw new AppError(400, 'Tidak bisa menghapus user admin');
      }

      // Delete user (akan cascade ke Booking, Sewa, Tagihan, Pembayaran)
      await db.orm.public.User.where({ id: userId }).delete();

      console.log(`User ${userId} berhasil dihapus`);
    } catch (error) {
      if (error instanceof AppError) throw error;
      console.error('Delete user error:', error);
      throw new AppError(500, 'Gagal menghapus user');
    }
  }
}

export const userService = new UserService();