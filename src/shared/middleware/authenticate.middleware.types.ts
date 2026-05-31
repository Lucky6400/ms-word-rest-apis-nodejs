import type { NextFunction, Request, Response } from 'express';

export type AuthenticateMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => void;
