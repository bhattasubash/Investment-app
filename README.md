# FUNDNEST Monorepo Setup

FUNDNEST is a modern, high-performance expert-managed wealth growth and investment platform. This repository contains the complete unified workspace for the investment application including client web interfaces, administrative portals, backend APIs, shared packages, and developer configurations.

---

## 🏗️ Monorepo Structure

We use a high-performance monorepo workspace managed via `pnpm` and optimized with `turbo` (Turborepo).

```text
├── apps/
│   ├── landing/          # Rebranded FUNDNEST landing & marketing pages (Next.js)
│   ├── web-app/          # Premium Client Web Portal (Next.js, Vanilla CSS + CSS Modules)
│   ├── admin-panel/      # Administrative & Moderator dashboard (Next.js)
│   ├── mobile-app/       # Client mobile application (scaffolded)
│   └── backend/          # Backend API services (NestJS + Prisma)
├── packages/
│   ├── shared-types/     # Shared TS types and database models
│   ├── shared-constants/ # Runtime constant arrays & business error codes
│   ├── shared-validators/# Dynamic Zod validation schemas
│   ├── shared-utils/     # Common helper formatters & privacy masking
│   ├── ui/               # Shared client React UI components
│   ├── config-typescript/# Core TypeScript configurations
│   └── config-eslint/    # Standard ESLint configurations
├── docker/               # Docker compose and container build configs
└── docker-compose.yml    # Database, Cache, and Proxy services
```

---

## 🛠️ Technology Overview

* **Frontend**: Next.js 16 (App Router, Turbopack, Vanilla CSS + CSS Modules)
* **Backend**: NestJS + Prisma ORM
* **Monorepo Build**: Turborepo + PNPM Workspaces
* **Services Stack**: PostgreSQL, Redis, PgBouncer

---

## 🚀 Installation & Quick Start

### Prerequisites
* **Node.js**: `v20.0.0` or higher
* **pnpm**: `v9.0.0` or higher
* **Docker & Docker Compose** (for database and redis components)

### Setup Steps
1. Clone the repository:
   ```bash
   git clone https://github.com/bhattasubash/Investment-app.git
   cd Investment-app
   ```

2. Install all dependencies:
   ```bash
   pnpm install
   ```

3. Spin up the infrastructure stack:
   ```bash
   docker-compose up -d
   ```

4. Run database migrations:
   ```bash
   pnpm db:migrate
   pnpm db:seed
   ```

5. Launch all workspace applications in development mode:
   ```bash
   pnpm dev
   ```

---

## ⚙️ Development Commands

| Command | Action |
| :--- | :--- |
| `pnpm dev` | Starts all applications in development mode |
| `pnpm build` | Compiles and builds all applications and packages |
| `pnpm lint` | Runs lint checkers across all files |
| `pnpm test` | Runs test suites in all packages |
| `pnpm clean` | Resets build caches and deletes local `node_modules` |
| `pnpm db:migrate` | Runs Prisma schema database migrations |
| `pnpm db:seed` | Seeds database with mock profiles and statistics |

---

## 🔐 Environment Variables Required

Create a `.env` file in `apps/backend/` or set variables inside your environment:

### Core Configuration
* `DATABASE_URL`: Prisma connection string (e.g. `postgresql://user:pass@localhost:5432/fundnest`)
* `REDIS_URL`: Redis server link (e.g. `redis://localhost:6379`)
* `JWT_SECRET`: Authorization tokens hashing key

### Dynamic UI Configurations (Configured globally in `web-app`)
* `NEXT_PUBLIC_MIN_DEPOSIT`: Minimum permitted USDT deposit (Default: `50 USDT`)
* `NEXT_PUBLIC_WITHDRAWAL_FEE`: Processing cost per withdrawal (Default: `0 USDT`)
* `NEXT_PUBLIC_DAILY_LIMIT`: Maximum daily withdrawal amount (Default: `100000 USDT`)
* `NEXT_PUBLIC_LOCK_IN_PERIOD`: Fund locking duration in days (Default: `90 days`)
* `NEXT_PUBLIC_REFERRAL_BONUS`: Referral commission percentage (Default: `10%`)
* `NEXT_PUBLIC_KYC_REVIEW_TIME`: KYC processing SLA description (Default: `24 hours`)

---

## 📦 Build Instructions

To verify builds for production compilation:
```bash
pnpm build
```

This compiles static assets for `@investment-platform/landing`, packages JS/TS bundles for `@investment-platform/web-app` (using CSS Modules and Ligature icon alignments), and outputs clean Next.js production builds.

---

## ⚡ Deployment Notes

* **Frontend Apps** (`landing`, `web-app`, `admin-panel`): Optimized for quick serverless deployment on Vercel or Netlify. Since they rely on Next.js 16 and standard Vanilla CSS + CSS Modules compilation, no complex pre-processors are required.
* **Backend API**: Prepared to run inside Node runtime environments, PM2 clusters, or Dockerized Kubernetes containers.

---

## 📄 License

Internal use only. All rights reserved. © 2026 FUNDNEST Inc.
