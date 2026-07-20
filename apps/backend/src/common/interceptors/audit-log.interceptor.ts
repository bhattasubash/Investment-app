import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Inject } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(@Inject(PrismaService) private prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user; // Populated by JwtAuthGuard if authenticated
    const { method, url, ip } = request;
    
    const isAdminRoute = url.includes('/api/admin/');
    const isWriteOp = ['POST', 'PUT', 'DELETE'].includes(method);

    return next.handle().pipe(
      tap({
        next: async () => {
          if (isAdminRoute && isWriteOp && user) {
            try {
              const description = `${user.role} (${user.email}) executed ${method} on ${url}`;
              await this.prisma.auditLog.create({
                data: {
                  eventType: `${method}_ADMIN_ACTION`,
                  adminId: user.role === 'ADMIN' || user.role === 'SUPER_ADMIN' ? user.userId : null,
                  userId: user.role === 'USER' ? user.userId : null,
                  description,
                  ipAddress: ip || null,
                  device: request.headers['user-agent'] || null,
                  result: 'SUCCESS',
                },
              });
            } catch (err) {
              console.error('Failed to write audit log:', err);
            }
          }
        },
        error: async (err: any) => {
          if (isAdminRoute && isWriteOp && user) {
            try {
              const description = `${user.role} (${user.email}) failed executing ${method} on ${url}: ${err.message}`;
              await this.prisma.auditLog.create({
                data: {
                  eventType: `${method}_ADMIN_ERROR`,
                  adminId: user.role === 'ADMIN' || user.role === 'SUPER_ADMIN' ? user.userId : null,
                  userId: user.role === 'USER' ? user.userId : null,
                  description,
                  ipAddress: ip || null,
                  device: request.headers['user-agent'] || null,
                  result: 'FAILURE',
                  remarks: err.message || 'Unknown error',
                },
              });
            } catch (logErr) {
              console.error('Failed to write failure audit log:', logErr);
            }
          }
        }
      })
    );
  }
}
