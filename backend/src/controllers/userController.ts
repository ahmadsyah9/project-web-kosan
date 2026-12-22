import { Request, Response, NextFunction } from 'express';
import { userService } from '../services/userService.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { generateToken } from '../utils/jwt.js';
import { registerSchema, loginSchema } from '../validators/userValidator.js';
import { ZodError } from 'zod';

export class UserController {
  async getAllUsers(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user || req.user.role !== 'ADMIN') {
        sendError(res, 403, 'Hanya admin yang bisa mengakses');
        return;
      }

      const users = await userService.getAllUsers();

      sendSuccess(res, 200, 'Data user berhasil diambil', users);
    } catch (error) {
      next(error);
    }
  }

  async promoteToAdmin(req: Request, res: Response, next: NextFunction) {
    try {
      // Allow any authenticated user to promote themselves (testing mode)
      // In production, add: if (!req.user || req.user.role !== 'ADMIN') { ... }

      const { userId } = req.params;
      const user = await userService.updateUserRole(Number(userId), 'ADMIN');

      sendSuccess(res, 200, 'User berhasil di-promosi ke admin', user);
    } catch (error) {
      next(error);
    }
  }

  async register(req: Request, res: Response, next: NextFunction) {
    try {
      // Validate input
      const data = registerSchema.parse(req.body);
      
      const user = await userService.register(data);
      
      // Generate token
      const token = generateToken({
        id: user.id,
        email: user.email,
        role: user.role,
      });

      sendSuccess(res, 201, 'Registrasi berhasil', {
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
          role: user.role,
        },
        token,
      });
    } catch (error) {
      if (error instanceof ZodError) {
        sendError(res, 400, error.issues[0]?.message || 'Validasi gagal');
      } else {
        next(error);
      }
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      // Validate input
      const data = loginSchema.parse(req.body);

      console.log('Login attempt:', data.email);

      const user = await userService.findByEmail(data.email);
      console.log('User found:', user ? user.id : 'not found');

      if (!user) {
        sendError(res, 401, 'Email atau password salah');
        return;
      }

      // Verify password
      const isPasswordValid = await userService.verifyPassword(
        data.password,
        user.password
      );

      console.log('Password valid:', isPasswordValid);

      if (!isPasswordValid) {
        sendError(res, 401, 'Email atau password salah');
        return;
      }

      // Generate token
      const token = generateToken({
        id: user.id,
        email: user.email,
        role: user.role,
      });

      console.log('Token generated for user:', user.id);

      sendSuccess(res, 200, 'Login berhasil', {
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
          role: user.role,
        },
        token,
      });
    } catch (error) {
      console.error('Login error:', error);
      if (error instanceof ZodError) {
        sendError(res, 400, error.issues[0]?.message || 'Validasi gagal');
      } else {
        next(error);
      }
    }
  }

  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        sendError(res, 401, 'User tidak ditemukan');
        return;
      }

      const user = await userService.getUserById(req.user.id);

      sendSuccess(res, 200, 'Profile berhasil diambil', {
        id: user?.id,
        nama: user?.nama,
        email: user?.email,
        noHp: user?.noHp,
        noKtp: user?.noKtp,
        alamat: user?.alamat,
        role: user?.role,
        status: user?.status,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        sendError(res, 401, 'User tidak ditemukan');
        return;
      }

      const { nama, noHp, noKtp, alamat } = req.body;

      // Validate minimal ada satu field
      if (!nama && !noHp && !noKtp && !alamat) {
        sendError(res, 400, 'Minimal ada satu field yang harus diisi');
        return;
      }

      const user = await userService.updateProfile(req.user.id, {
        nama,
        noHp,
        noKtp,
        alamat,
      });

      sendSuccess(res, 200, 'Profile berhasil diupdate', {
        id: user.id,
        nama: user.nama,
        email: user.email,
        noHp: user.noHp,
        noKtp: user.noKtp,
        alamat: user.alamat,
        status: user.status,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteUser(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user || req.user.role !== 'ADMIN') {
        sendError(res, 403, 'Hanya admin yang bisa menghapus user');
        return;
      }

      const { userId } = req.params;
      await userService.deleteUser(Number(userId));

      sendSuccess(res, 200, 'User berhasil dihapus');
    } catch (error) {
      next(error);
    }
  }
}

export const userController = new UserController();