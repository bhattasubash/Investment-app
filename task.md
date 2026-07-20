# Investment Platform — Implementation & Alignment Checklist

## Phase 1: Security Audit Fixes (Completed)
- [x] Remediate float precision calculations using BigInt inside formatUSDT utility
- [x] Implement secure client-side cookie helper module (setCookie, getCookie, eraseCookie)
- [x] Update admin panel login page to store credentials in cookies instead of localStorage
- [x] Refactor withdrawal validator schema to check for TRC20 address standards
- [x] Implement double-submission loading state disablers on all transaction forms
- [x] Design Google Authenticator 2FA verification popup overlay on withdrawal submissions

## Phase 2: Hollow Components Implementation (Completed)
- [x] Implement variant-based Card component with customizable padding
- [x] Implement Input component with custom labels, helper texts, error state validation, and leading icon templates
- [x] Implement Modal component with backdrop blur, Esc key listener, scroll locking, and customizable footer slots
- [x] Implement Button component with support for Lucide React icons and integrated loading spinner

## Phase 3: Icon & Styles Cleanups (Completed)
- [x] Standardize all icons to Lucide React across login, register, dashboard, deposit, withdraw, referral, profile, kyc, and layout pages in web-app
- [x] Remove Google Material Symbols external stylesheet imports from web-app RootLayout
- [x] Clean up globals.css styles

## Phase 4: Custom Change Requests (Completed)
- [x] Update lock period fallback configuration to 90 Days in system.config.ts and env templates
- [x] Add glassmorphic remaining days countdown banner inside user dashboard wallet card
- [x] Remove KYC module navigation nodes from Sidebar drawer
- [x] Remove KYC documents validation rows from profile settings
- [x] Replace KYC route with client-side redirect component sending direct visits back to dashboard
- [x] Update onboarding timelines on landing sections

## Phase 5: Backend Integration (Completed)
- [x] **Sub-Phase 2.1: Prisma Schema & Database Foundation**
  - [x] Define relational schema with 11 core entities (no KYC model)
  - [x] Add comprehensive database indexes on FKs, status, email, and dates for scale
  - [x] Add totpSecret (encrypted at rest) and recoveryCodes (bcrypt-hashed) columns
  - [x] Create seed script initializing SystemSetting rows and SUPER_ADMIN
  - [x] Establish unified StorageService interface with LocalDiskStorageService and S3StorageService
  - [x] Manually inject SQL Check Constraint ("currentBalance" >= 0) to Wallet table migration script
- [x] **Sub-Phase 2.2: Core Infrastructure Modules**
  - [x] Implement global NestJS PrismaService (logging SQL queries in dev)
  - [x] Implement NestJS ConfigModule with environment variable validation schema (env.validation.ts)
  - [x] Implement NestJS RedisModule (connection pooling + get/set/del wrappers)
  - [x] Implement global exception filter, guards, interceptors, and pipes
  - [x] Implement custom RedisThrottlerStorage for distributed and scalable rate limiting
- [x] **Sub-Phase 2.3: Authentication Module**
  - [x] Wire up register, login, logout, reset-password, and profile endpoints
  - [x] Use httpOnly secure cookies for token storage
  - [x] Add single-device sessions via Redis and password-change session invalidation
  - [x] Add rate limiting for public endpoints (ThrottlerGuard selective throttling)
  - [x] Add secure Refresh Token Rotation (RTR) and reuse/replay detection to revoke compromised sessions
- [x] **Sub-Phase 2.4: User & Wallet Modules**
  - [x] Wire user profile CRUD endpoints
  - [x] Implement Decimal balance computing and lock-period countdowns
  - [x] Implement password change endpoint with dynamic Redis session invalidations
- [x] **Sub-Phase 2.5: Financial Operations**
  - [x] Wire deposit requests with transaction reference and storage uploads
  - [x] Wire withdrawals with 90-day locks, 12% fees, $3K daily limits, and atomic balance decrement transactions
  - [x] Wire row-level database locking (FOR UPDATE) inside PostgreSQL to prevent race conditions
  - [x] Wire 2FA verification (Google Authenticator TOTP) and recovery backup codes flows
- [x] **Sub-Phase 2.6: Compounding Engine & Referrals**
  - [x] Implement compounding cron jobs using atomic transaction updates and unique dates constraints
  - [x] Implement referral settlement cron jobs executing monthly using Redis locks
- [x] **Sub-Phase 2.7: Admin APIs & Frontend API Wiring**
  - [x] Build admin panel APIs (approvals, users, settings, immutable audits)
