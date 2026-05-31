import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';

type RequestProperty = 'body' | 'query' | 'params';

export function validate<T>(schema: ZodType<T>, property: RequestProperty = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req[property]);
    if (!parsed.success) {
      next(parsed.error);
      return;
    }

    if (property === 'body') {
      req.body = parsed.data;
    } else if (property === 'params') {
      Object.assign(req.params, parsed.data);
    } else {
      req.validatedQuery = parsed.data;
    }
    next();
  };
}
