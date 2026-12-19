/**
 * Logging policy.
 *
 * Every path below is redacted before a log line is written. Add a path here
 * before logging a new sensitive field; never log raw request bodies.
 */
export const REDACT_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'res.headers["set-cookie"]',
  'req.body',
  'request.body',
  'res.body',
  'password',
  'currentPassword',
  'newPassword',
  'passwordHash',
  'token',
  'accessToken',
  'refreshToken',
  'sessionToken',
  'csrfToken',
  'guestToken',
  'orderAccessToken',
  'paymentReference',
  'checkoutRequestId',
  'mpesaReceipt',
  'phone',
  'email',
  'address',
  '*.password',
  '*.passwordHash',
  '*.token',
  '*.sessionToken',
  '*.csrfToken',
  '*.guestToken',
  '*.checkoutRequestId',
  '*.mpesaReceipt',
  '*.paymentReference',
  '*.email',
  '*.phone',
  '*.address',
  '*.*.password',
  '*.*.token',
  '*.*.email',
  '*.*.phone',
  '*.*.address',
] as const;

export interface LoggerOptions {
  level: string;
  redact: {
    paths: string[];
    censor: string;
  };
}

export function createLoggerOptions(level: string): LoggerOptions {
  return {
    level,
    redact: {
      paths: [...REDACT_PATHS],
      censor: '[REDACTED]',
    },
  };
}
