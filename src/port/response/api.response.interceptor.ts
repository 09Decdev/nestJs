import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse, ResponseMetadata } from './api.response';

@Injectable()
export class TransformResponseInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    const request = context.switchToHttp().getRequest();
    const statusCode = context.switchToHttp().getResponse().statusCode;

    return next.handle().pipe(
      map((data) => {
        if (data && typeof data === 'object' && 'success' in data) {
          return data;
        }

        let responseData = data;
        let metadata: ResponseMetadata | undefined;

        if (data && typeof data === 'object' && 'items' in data) {
          responseData = data.items;
          metadata = {
            page: data.page,
            limit: data.limit,
            total: data.total,
            totalPages: data.totalPages,
          };
        }

        return {
          success: true,
          statusCode,
          message: this.getDefaultMessage(request.method, statusCode),
          data: responseData,
          metadata,
          timestamp: new Date().toISOString(),
        };
      }),
    );
  }

  private getDefaultMessage(method: string, statusCode: number): string {
    if (statusCode === 201) return 'Resource created successfully';
    if (statusCode === 204) return 'Resource deleted successfully';
    
    switch (method) {
      case 'GET':
        return 'Data retrieved successfully';
      case 'POST':
        return 'Data created successfully';
      case 'PUT':
      case 'PATCH':
        return 'Data updated successfully';
      case 'DELETE':
        return 'Data deleted successfully';
      default:
        return 'Request processed successfully';
    }
  }
}