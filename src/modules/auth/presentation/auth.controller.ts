import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { sendNoContent, sendSuccess } from '@/core/http/api-response.js';
import type { AuthService } from '../application/auth.service.js';
import type { signInSchema, signUpSchema } from '../dto/auth.dto.js';
import type { z } from 'zod';

type SignUpBody = z.infer<typeof signUpSchema>;
type SignInBody = z.infer<typeof signInSchema>;

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  signUp = async (req: Request, res: Response): Promise<void> => {
    const body = req.body as SignUpBody;
    const result = await this.authService.signUp(body);
    sendSuccess(res, StatusCodes.CREATED, result);
  };

  signIn = async (req: Request, res: Response): Promise<void> => {
    const body = req.body as SignInBody;
    const result = await this.authService.signIn(body);
    sendSuccess(res, StatusCodes.OK, result);
  };

  signOut = async (req: Request, res: Response): Promise<void> => {
    await this.authService.signOut(req.user!.id);
    sendNoContent(res);
  };

  me = async (req: Request, res: Response): Promise<void> => {
    const user = await this.authService.getMe(req.user!.id);
    sendSuccess(res, StatusCodes.OK, user);
  };
}
