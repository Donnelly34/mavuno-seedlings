/**
 * Application error taxonomy.
 *
 * Errors are transport-agnostic. The HTTP layer maps them to RFC 9457
 * problem details; domain and application code never import Fastify.
 */
export interface FieldError {
  field: string;
  code: string;
  message: string;
}

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly title: string;
  readonly detail: string;
  readonly errors: FieldError[] | undefined;

  constructor(
    statusCode: number,
    code: string,
    title: string,
    detail: string,
    errors?: FieldError[]
  ) {
    super(detail);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
    this.title = title;
    this.detail = detail;
    this.errors = errors;
  }
}

export class ValidationError extends AppError {
  constructor(detail: string, errors?: FieldError[]) {
    super(422, 'VALIDATION_ERROR', 'Validation error', detail, errors);
  }
}

export class NotFoundError extends AppError {
  constructor(detail = 'The requested resource was not found.') {
    super(404, 'NOT_FOUND', 'Not found', detail);
  }
}

export class ConflictError extends AppError {
  constructor(detail: string, code = 'CONFLICT') {
    super(409, code, 'Conflict', detail);
  }
}

export class UnauthorizedError extends AppError {
  constructor(detail = 'Authentication is required.') {
    super(401, 'UNAUTHORIZED', 'Unauthorized', detail);
  }
}

export class ForbiddenError extends AppError {
  constructor(detail = 'You are not permitted to perform this action.') {
    super(403, 'FORBIDDEN', 'Forbidden', detail);
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(detail = 'The service is temporarily unavailable.') {
    super(503, 'SERVICE_UNAVAILABLE', 'Service unavailable', detail);
  }
}
