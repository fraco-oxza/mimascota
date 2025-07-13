/**
 * Custom Error Classes for better error handling
 */

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly code?: string;

  constructor(
    message: string,
    statusCode: number = 500,
    isOperational: boolean = true,
    code?: string
  ) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.code = code;

    // Maintains proper stack trace for where error was thrown
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, field?: string) {
    super(message, 400, true, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication failed') {
    super(message, 401, true, 'AUTHENTICATION_ERROR');
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Access denied') {
    super(message, 403, true, 'AUTHORIZATION_ERROR');
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = 'Resource') {
    super(`${resource} not found`, 404, true, 'NOT_FOUND_ERROR');
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409, true, 'CONFLICT_ERROR');
    this.name = 'ConflictError';
  }
}

export class DatabaseError extends AppError {
  constructor(message: string = 'Database operation failed') {
    super(message, 500, true, 'DATABASE_ERROR');
    this.name = 'DatabaseError';
  }
}

export class ExternalServiceError extends AppError {
  constructor(service: string, message: string = 'External service error') {
    super(`${service}: ${message}`, 502, true, 'EXTERNAL_SERVICE_ERROR');
    this.name = 'ExternalServiceError';
  }
}

// Error code mappings for database errors
export const DB_ERROR_CODES = {
  UNIQUE_VIOLATION: '23505',
  FOREIGN_KEY_VIOLATION: '23503',
  NOT_NULL_VIOLATION: '23502',
  CHECK_VIOLATION: '23514'
} as const;

/**
 * Helper function to handle database errors and convert them to appropriate AppErrors
 */
export function handleDatabaseError(error: any, context?: string): AppError {
  if (error.code === DB_ERROR_CODES.UNIQUE_VIOLATION) {
    if (error.constraint?.includes('email')) {
      return new ConflictError('Email already exists');
    }
    if (error.constraint?.includes('chip')) {
      return new ConflictError('Chip number already exists');
    }
    return new ConflictError('Resource already exists');
  }

  if (error.code === DB_ERROR_CODES.FOREIGN_KEY_VIOLATION) {
    return new ValidationError('Referenced resource does not exist');
  }

  if (error.code === DB_ERROR_CODES.NOT_NULL_VIOLATION) {
    return new ValidationError(`Required field missing: ${error.column}`);
  }

  if (error.code === DB_ERROR_CODES.CHECK_VIOLATION) {
    return new ValidationError('Data validation failed');
  }

  // Log unexpected database errors for monitoring
  console.error(`Unexpected database error in ${context || 'unknown context'}:`, error);
  
  return new DatabaseError('Database operation failed');
}

/**
 * Helper function to check if an error is operational (safe to expose to client)
 */
export function isOperationalError(error: Error): boolean {
  if (error instanceof AppError) {
    return error.isOperational;
  }
  return false;
}
