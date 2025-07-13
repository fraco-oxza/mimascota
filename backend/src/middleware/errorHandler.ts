import { Request, Response, NextFunction } from 'express';
import { AppError, isOperationalError } from '../types/errors';

/**
 * Global error handling middleware
 * This should be the last middleware in the app
 */
export function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // If response was already sent, delegate to default Express error handler
  if (res.headersSent) {
    return next(error);
  }

  // Log error for monitoring (always log to console/logging service)
  logError(error, req);

  // Handle operational errors (safe to expose to client)
  if (error instanceof AppError && error.isOperational) {
    res.status(error.statusCode).json({
      error: error.message,
      code: error.code,
      ...(error.statusCode === 400 && { type: 'validation_error' })
    });
    return;
  }

  // Handle programming errors and unexpected errors
  // Don't leak error details to client in production
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  res.status(500).json({
    error: 'Internal server error',
    code: 'INTERNAL_SERVER_ERROR',
    ...(isDevelopment && {
      details: error.message,
      stack: error.stack
    })
  });
}

/**
 * Async error wrapper to catch errors in async route handlers
 */
export function catchAsync(fn: Function) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Error logging function
 */
function logError(error: Error, req: Request): void {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.originalUrl;
  const userAgent = req.get('User-Agent') || 'Unknown';
  const userId = (req as any).user?.id || 'Anonymous';

  const logData = {
    timestamp,
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack,
      ...(error instanceof AppError && {
        statusCode: error.statusCode,
        code: error.code,
        isOperational: error.isOperational
      })
    },
    request: {
      method,
      url,
      userAgent,
      userId
    }
  };

  if (error instanceof AppError && error.isOperational) {
    // Operational errors (expected) - log as info
    console.info('Operational error:', JSON.stringify(logData, null, 2));
  } else {
    // Programming errors or unexpected errors - log as error
    console.error('Unexpected error:', JSON.stringify(logData, null, 2));
  }
}

/**
 * Helper to create standardized success responses
 */
export function sendSuccess(
  res: Response,
  data: any,
  statusCode: number = 200,
  message?: string
): void {
  res.status(statusCode).json({
    success: true,
    ...(message && { message }),
    data
  });
}

/**
 * Helper to handle not found resources
 */
export function handleNotFound(resource: string, identifier?: string | number): never {
  const message = identifier 
    ? `${resource} with ID ${identifier} not found`
    : `${resource} not found`;
  throw new AppError(message, 404, true, 'NOT_FOUND');
}
