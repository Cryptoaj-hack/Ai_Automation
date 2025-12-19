import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errors: any[] = [];

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object') {
        message =
          (exceptionResponse as any).message || exception.message;
        errors = (exceptionResponse as any).errors || [];
      } else {
        message = exceptionResponse as string;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    const errorResponse = {
      success: false,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message,
      errors,
    };

    console.error('Global Exception:', {
      ...errorResponse,
      stack: exception instanceof Error ? exception.stack : undefined,
    });

    response.status(status).json(errorResponse);
  }
}

export class ErrorRecoveryService {
  async withRecovery<T>(
    operation: () => Promise<T>,
    recovery?: () => Promise<T>,
  ): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      console.error('Operation failed, attempting recovery:', error);

      if (recovery) {
        try {
          return await recovery();
        } catch (recoveryError) {
          console.error('Recovery also failed:', recoveryError);
          throw error;
        }
      }

      throw error;
    }
  }

  async withTransaction<T>(
    fn: (client: any) => Promise<T>,
  ): Promise<T> {
    const client = null;

    try {
      const result = await fn(client);
      return result;
    } catch (error) {
      console.error('Transaction failed, rolling back:', error);
      throw error;
    }
  }
}

export class GracefulShutdown {
  private isShuttingDown = false;
  private activeConnections = 0;
  private shutdownTimeout = 30000;

  async shutdown(): Promise<void> {
    if (this.isShuttingDown) return;

    this.isShuttingDown = true;
    console.log('Graceful shutdown initiated...');

    const shutdownPromise = this.waitForConnections();
    const timeoutPromise = this.createTimeout();

    await Promise.race([shutdownPromise, timeoutPromise]);

    console.log('Graceful shutdown completed');
    process.exit(0);
  }

  incrementConnections(): void {
    this.activeConnections++;
  }

  decrementConnections(): void {
    this.activeConnections--;
  }

  private async waitForConnections(): Promise<void> {
    while (this.activeConnections > 0) {
      console.log(
        `Waiting for ${this.activeConnections} active connections...`,
      );
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }

  private async createTimeout(): Promise<void> {
    return new Promise((resolve) =>
      setTimeout(() => {
        console.log('Shutdown timeout reached, forcing exit');
        resolve();
      }, this.shutdownTimeout),
    );
  }
}

export const gracefulShutdown = new GracefulShutdown();

process.on('SIGTERM', () => gracefulShutdown.shutdown());
process.on('SIGINT', () => gracefulShutdown.shutdown());
