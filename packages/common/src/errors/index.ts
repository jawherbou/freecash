import { HttpException, HttpStatus } from '@nestjs/common';

export class DomainError extends HttpException {
  constructor(message: string, status: HttpStatus = HttpStatus.BAD_REQUEST) {
    super({ message, statusCode: status }, status);
  }
}

export class NotFoundError extends DomainError {
  constructor(resource: string) {
    super(`${resource} not found`, HttpStatus.NOT_FOUND);
  }
}

export class UnauthorizedError extends DomainError {
  constructor(message = 'Unauthorized') {
    super(message, HttpStatus.UNAUTHORIZED);
  }
}

export class ForbiddenError extends DomainError {
  constructor(message = 'Forbidden') {
    super(message, HttpStatus.FORBIDDEN);
  }
}

export class InsufficientBalanceError extends DomainError {
  constructor() {
    super('Insufficient balance', HttpStatus.BAD_REQUEST);
  }
}

export class FraudRejectedError extends DomainError {
  constructor(score: number) {
    super(`Transaction rejected by fraud check (score: ${score})`, HttpStatus.FORBIDDEN);
  }
}
