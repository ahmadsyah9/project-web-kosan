import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt.js';
import { sendError } from '../utils/response.js';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      sendError(res, 401, 'Token tidak ditemukan');
      return;
    }

    const token = authHeader.substring(7); // Remove "Bearer "
    const payload = verifyToken(token);

    // Attach user ke request
    req.user = payload;
    next();
  } catch (error) {
    sendError(res, 401, 'Token tidak valid');
  }
};

// Optional: Middleware untuk check role
export const adminOnly = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (req.user?.role !== 'ADMIN') {
    sendError(res, 403, 'Hanya admin yang bisa akses');
    return;
  }
  next();
};