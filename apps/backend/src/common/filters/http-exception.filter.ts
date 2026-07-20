import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errorCode = 'ERR_GEN_500';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const resObj = exception.getResponse() as any;

      if (typeof resObj === 'object' && resObj !== null) {
        message = Array.isArray(resObj.message) ? resObj.message.join(', ') : resObj.message || message;
        errorCode = resObj.errorCode || (status === HttpStatus.BAD_REQUEST ? 'ERR_VAL_001' : 'ERR_GEN_001');
      } else if (typeof resObj === 'string') {
        message = resObj;
      }
    } else if (exception instanceof Error) {
      // In development, return actual error details; in production return safe summary
      message = process.env.NODE_ENV === 'development' ? exception.message : 'Internal server error';
    }

    response.status(status).json({
      success: false,
      message,
      errorCode,
    });
  }
}
