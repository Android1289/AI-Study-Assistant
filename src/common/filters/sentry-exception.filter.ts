import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import * as Sentry from '@sentry/node';

/**
 * Global exception filter.
 * - Known HttpExceptions (validation errors, 404s, etc.) are returned to the
 *   client as-is and are NOT sent to Sentry (they're expected, not bugs).
 * - Unknown/unexpected errors are captured in Sentry with request context
 *   and returned to the client as a generic 500 so internals aren't leaked.
 */
@Catch()
export class SentryExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const isHttpException = exception instanceof HttpException;
    const status = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    if (!isHttpException || status >= 500) {
      Sentry.withScope((scope) => {
        scope.setContext('request', {
          method: request.method,
          url: request.url,
          body: request.body,
        });
        Sentry.captureException(exception);
      });
      this.logger.error(
        `Unhandled exception on ${request.method} ${request.url}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const message = isHttpException
      ? exception.getResponse()
      : 'Internal server error. Our team has been notified.';

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message,
    });
  }
}
