import { Response } from 'express';
import { ApiResponse } from '../types/index.js';

export const sendResponse = <T>(
  res: Response,
  statusCode: number,
  status: 'success' | 'error',
  message: string,
  data?: T
) => {
  const response: ApiResponse<T> = {
    status,
    message,
    ...(data && { data }),
  };

  res.status(statusCode).json(response);
};

export const sendSuccess = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data?: T
) => {
  sendResponse(res, statusCode, 'success', message, data);
};

export const sendError = (
  res: Response,
  statusCode: number,
  message: string
) => {
  sendResponse(res, statusCode, 'error', message);
};