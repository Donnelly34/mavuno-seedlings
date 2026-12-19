/**
 * Allowlisted diagnostic representation for logs.
 *
 * Arbitrary errors and domain objects must never be logged directly:
 * Pino's error serializer includes the message and stack, which can contain
 * SQL parameters, credentials or personal data that redaction cannot reach.
 */
export interface LoggableError {
  name: string;
  code?: string;
  statusCode?: number;
}

function isAppErrorLike(
  error: unknown
): error is { name?: unknown; code: string; statusCode: number } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as { code?: unknown }).code === 'string' &&
    'statusCode' in error &&
    typeof (error as { statusCode?: unknown }).statusCode === 'number'
  );
}

export function toLoggableError(error: unknown): LoggableError {
  if (isAppErrorLike(error)) {
    return {
      name: typeof error.name === 'string' ? error.name : 'AppError',
      code: error.code,
      statusCode: error.statusCode,
    };
  }

  if (error instanceof Error) {
    return { name: error.name };
  }

  return { name: 'UnknownError' };
}
