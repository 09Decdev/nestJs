import { ApiErrorResponse, ApiResponse } from "./api.response";

export class ResponseHelper {
  static success<T>(
    data: T,
    message = 'Success',
    statusCode = 200,
  ): ApiResponse<T> {
    return {
      success: true,
      statusCode,
      message,
      data,
      timestamp: new Date().toISOString(),
    };
  }

  static successWithPagination<T>(
    items: T[],
    page: number,
    limit: number,
    total: number,
    message = 'Data retrieved successfully',
  ): ApiResponse<T[]> {
    return {
      success: true,
      statusCode: 200,
      message,
      data: items,
      metadata: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      timestamp: new Date().toISOString(),
    };
  }

  static error(
    message: string,
    statusCode = 400,
    error = 'BAD_REQUEST',
  ): ApiErrorResponse {
    return {
      success: false,
      statusCode,
      message,
      error,
      timestamp: new Date().toISOString(),
    };
  }
}