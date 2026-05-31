import { StatusCodes } from 'http-status-codes';

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(StatusCodes.NOT_FOUND, 'NOT_FOUND', message);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(StatusCodes.UNAUTHORIZED, 'UNAUTHORIZED', message);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') {
    super(StatusCodes.FORBIDDEN, 'FORBIDDEN', message);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Conflict') {
    super(StatusCodes.CONFLICT, 'CONFLICT', message);
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Bad request') {
    super(StatusCodes.BAD_REQUEST, 'BAD_REQUEST', message);
  }
}

export class PayloadTooLargeError extends AppError {
  constructor(message = 'Document exceeds maximum allowed size') {
    super(StatusCodes.REQUEST_TOO_LONG, 'DOCUMENT_TOO_LARGE', message);
  }
}
