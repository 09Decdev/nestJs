export interface ApiResponse<T = any> {
  success: boolean;
  statusCode: number;
  message: string;
  data?: T;
  metadata?: ResponseMetadata;
  timestamp: string;
}

export interface ResponseMetadata {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}

export interface ApiErrorResponse {
  success: false;
  statusCode: number;
  message: string;
  error: string;
  errors?: ValidationError[];
  timestamp: string;
  path?: string;
  traceId?: string;
}

export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}
