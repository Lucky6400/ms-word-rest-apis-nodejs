import type { Response } from 'express';

export function sendSuccess<T>(res: Response, statusCode: number, data: T): void {
  res.status(statusCode).json({ success: true, data });
}

export function sendNoContent(res: Response): void {
  res.status(204).send();
}
