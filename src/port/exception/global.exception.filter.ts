import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { ApiErrorResponse, ValidationError } from '../response/api.response'; // Import từ file interface

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const traceId = uuidv4();

    const statusCode =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    let message = 'Internal server error';
    let error = 'INTERNAL_SERVER_ERROR';
    let errors: ValidationError[] | undefined;

    if (exception instanceof HttpException) {
      const exceptionResponse = exception.getResponse();
      
      if (typeof exceptionResponse === 'object') {
        message = (exceptionResponse as any).message || message;
        error = (exceptionResponse as any).error || error;
        
        if (Array.isArray((exceptionResponse as any).message)) {
          errors = (exceptionResponse as any).message.map((msg: any) => ({
            field: msg.property || 'unknown',
            message: msg.constraints
              ? Object.values(msg.constraints).join(', ')
              : msg,
          }));
          message = 'Validation failed';
        }
      } else {
        message = exceptionResponse as string;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    const errorResponse: ApiErrorResponse = {
      success: false,
      statusCode,
      message,
      error,
      ...(errors && { errors }),
      timestamp: new Date().toISOString(),
      path: request.url,
      traceId,
    };

    console.error(`[${traceId}] Error:`, {
      statusCode,
      message,
      path: request.url,
      stack: exception.stack,
    });

    response.status(statusCode).json(errorResponse);
  }
}