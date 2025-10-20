import { HttpException, HttpStatus } from '@nestjs/common';

export class BusinessException extends HttpException {
  constructor(message: string, statusCode = HttpStatus.BAD_REQUEST) {
    super(
      {
        message,
        error: 'BUSINESS_LOGIC_ERROR',
      },
      statusCode,
    );
  }
}

export class ResourceNotFoundException extends HttpException {
  constructor(resource: string, id?: string | number) {
    const message = id
      ? `${resource} with id ${id} not found`
      : `${resource} not found`;
    super(
      {
        message,
        error: 'RESOURCE_NOT_FOUND',
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class UnauthorizedException extends HttpException {
  constructor(message = 'Unauthorized access') {
    super(
      {
        message,
        error: 'UNAUTHORIZED',
      },
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class ForbiddenException extends HttpException {
  constructor(message = 'Access forbidden') {
    super(
      {
        message,
        error: 'FORBIDDEN',
      },
      HttpStatus.FORBIDDEN,
    );
  }
}
export class LockerException extends HttpException {
  constructor(message = 'TÀI KHOẢN ĐANG BỊ KHÓA') {
    super(
      {
        message,
        error: 'ACCOUNT LOCKER',
      },
      HttpStatus.LOCKED,
    );
  }
}
