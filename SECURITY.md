# Security Policy & Vulnerability Reporting

---

## 1. Security Architecture & Controls

The **Fundnest Platform** implements enterprise-grade security controls:

- **Authentication**: JWT access tokens (1h expiration) with refresh token rotation (7d expiration) stored in Redis blacklist.
- **Role-Based Access Control**: Strict NestJS `RolesGuard` protecting administrative endpoints (`/api/admin/*`).
- **Data Protection**: Monetary values stored as precise `Prisma.Decimal` (Decimal 20, 8) to prevent floating-point rounding errors.
- **Security Headers (Helmet)**: HSTS (`max-age=31536000`), CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`.
- **Rate Limiting**: NestJS `ThrottlerModule` with `RedisThrottlerStorage` restricting brute-force requests.
- **Secrets Governance**: Zero production secrets or private keys in source code. All credentials externalized via environment variables.

---

## 2. Reporting a Vulnerability

If you discover a potential security vulnerability within the Fundnest platform:

1. **Do NOT open a public GitHub issue.**
2. Send a detailed report to `security@fundnest.io` containing:
   - Description of the vulnerability and affected endpoints.
   - Proof of Concept (PoC) or reproduction steps.
   - Technical impact assessment.
3. Our security team will acknowledge receipt within 24 hours and issue updates every 48 hours until resolved.
