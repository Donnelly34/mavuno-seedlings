import type { FastifyInstance, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';

import { AppError } from './errors.js';
import { PolicyNotConfiguredError } from '../../shared/policies/policy-error.js';
import { toLoggableError } from '../logging/sanitize.js';

/**
 * RFC 9457 Problem Details response.
 * https://www.rfc-editor.org/rfc/rfc9457
 */
export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  code: string;
  requestId: string;
  errors?: Array<{ field: string; code: string; message: string }>;
}

function problemType(code: string): string {
  return `urn:mavuno:problem:${code.toLowerCase().replaceAll('_', '-')}`;
}

/**
 * Maps any thrown value to a safe problem response.
 *
 * Unknown errors never expose their message: it may contain SQL, secrets or
 * internal implementation details.
 */
export function toProblem(
  error: unknown,
  request: Pick<FastifyRequest, 'url' | 'id'>
): { statusCode: number; body: ProblemDetails } {
  const base = {
    instance: request.url,
    requestId: String(request.id),
  };

  if (error instanceof ZodError) {
    const errors = error.issues.map((issue) => ({
      field: issue.path.join('.') || '(root)',
      code: 'INVALID',
      message: issue.message,
    }));

    return {
      statusCode: 422,
      body: {
        ...base,
        type: problemType('VALIDATION_ERROR'),
        title: 'Validation error',
        status: 422,
        detail: 'One or more fields are invalid.',
        code: 'VALIDATION_ERROR',
        errors,
      },
    };
  }

  if (error instanceof PolicyNotConfiguredError) {
    return {
      statusCode: 503,
      body: {
        ...base,
        type: problemType('POLICY_NOT_CONFIGURED'),
        title: 'Policy not configured',
        status: 503,
        detail:
          'This operation is unavailable until the required business policy is approved.',
        code: 'POLICY_NOT_CONFIGURED',
      },
    };
  }

  if (error instanceof AppError) {
    const body: ProblemDetails = {
      ...base,
      type: problemType(error.code),
      title: error.title,
      status: error.statusCode,
      detail: error.detail,
      code: error.code,
    };

    if (error.errors) {
      body.errors = error.errors;
    }

    return { statusCode: error.statusCode, body };
  }

  const candidateStatus = (error as { statusCode?: unknown } | null)
    ?.statusCode;
  const status = typeof candidateStatus === 'number' ? candidateStatus : 500;

  if (status >= 400 && status < 500) {
    const code =
      status === 401
        ? 'UNAUTHORIZED'
        : status === 403
          ? 'FORBIDDEN'
          : status === 404
            ? 'NOT_FOUND'
            : status === 429
              ? 'RATE_LIMITED'
              : 'BAD_REQUEST';

    return {
      statusCode: status,
      body: {
        ...base,
        type: problemType(code),
        title: 'Request could not be processed',
        status,
        detail: 'The request could not be processed.',
        code,
      },
    };
  }

  return {
    statusCode: 500,
    body: {
      ...base,
      type: problemType('INTERNAL_ERROR'),
      title: 'Internal server error',
      status: 500,
      detail: 'An unexpected error occurred.',
      code: 'INTERNAL_ERROR',
    },
  };
}

export function registerErrorHandler(app: FastifyInstance): void {
  app.setErrorHandler((error, request, reply) => {
    const { statusCode, body } = toProblem(error, request);

    if (statusCode >= 500) {
      // Never log the raw error: its message/stack may contain SQL
      // parameters, credentials or personal data. Redaction cannot reach
      // inside Pino's error serializer.
      request.log.error(
        { error: toLoggableError(error) },
        'request failed'
      );

      if (process.env.NODE_ENV === 'development' && error instanceof Error) {
        request.log.debug({ stack: error.stack }, 'error stack (development only)');
      }
    } else {
      request.log.warn({ code: body.code }, 'request rejected');
    }

    reply
      .status(statusCode)
      .type('application/problem+json')
      .send(body);
  });

  app.setNotFoundHandler((request, reply) => {
    reply
      .status(404)
      .type('application/problem+json')
      .send({
        type: problemType('NOT_FOUND'),
        title: 'Not found',
        status: 404,
        detail: 'The requested resource was not found.',
        instance: request.url,
        code: 'NOT_FOUND',
        requestId: String(request.id),
      } satisfies ProblemDetails);
  });
}
