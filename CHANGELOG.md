# Changelog

All notable changes to the Fundnest Investment Platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0-rc1] - 2026-07-29

### Added
- Enterprise health, readiness, and liveness probes (`/api/health`, `/api/ready`, `/api/live`) in NestJS backend.
- Quantitative high-concurrency API load testing suite (`test-load-simulation.js`) benchmarking up to 1,000 Virtual Users.
- PostgreSQL automated backup and restore rehearsal suite (`test-backup-restore-rehearsal.js`).
- Complete physical device testing guide (`physical_device_verification_guide.md`) for Android hardware & Expo Go.
- Production deployment guide (`DEPLOYMENT.md`), Security Policy (`SECURITY.md`), and Staging plan (`phase_6a_staging_deployment_plan.md`).

### Security & Compliance
- Upgraded Next.js dependencies across web applications (`web-app`, `admin-panel`, `landing`) to `16.2.12` (0 production audit vulnerabilities).
- Helmet security headers active (`HSTS`, `CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`).
- Redis rate-limiting active with sliding window throttling.
- Fully removed all legacy KYC file upload references per business specification.

### Fixed
- Fixed TRC20 wallet address validation to enforce Base58 alphanumeric string rules.
- Fixed non-production deposit stub TXID generation to parse cleanly without numeric overflow.
- Resolved monorepo dependency audit discrepancy.
