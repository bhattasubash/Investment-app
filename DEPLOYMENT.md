# Fundnest Staging & Production Deployment Guide (DigitalOcean)

---

## 1. Overview & Infrastructure Topology

This document provides the operational guide for deploying the **Fundnest Investment Platform** to a DigitalOcean droplet using Docker Compose, NGINX reverse proxy, Let's Encrypt SSL, PostgreSQL 16, and Redis 7.

```
                            ┌────────────────────────────────────────┐
                            │ DigitalOcean Droplet (Ubuntu 24.04)    │
                            │ Public IP / Domain                     │
                            └───────────────────┬────────────────────┘
                                                │
                                       ┌────────┴────────┐
                                       │ NGINX Proxy     │
                                       │ (Ports 80/443)  │
                                       │ Let's Encrypt   │
                                       └────────┬────────┘
                                                │
                 ┌──────────────────────────────┼──────────────────────────────┐
                 │                              │                              │
                 ▼                              ▼                              ▼
    ┌────────────────────────┐     ┌────────────────────────┐     ┌────────────────────────┐
    │ NestJS Backend API     │     │ Next.js Web App        │     │ Next.js Admin Panel    │
    │ (Container: api:4000)  │     │ (Container: web:3000)  │     │ (Container: admin:3001)│
    └────────────┬───────────┘     └────────────────────────┘     └────────────────────────┘
                 │
        ┌────────┴────────┐
        │ Internal Docker │
        │ Private Network │
        └────────┬────────┘
                 │
        ┌────────┴──────────────────────────────┐
        │                                       │
        ▼                                       ▼
┌────────────────────────┐             ┌────────────────────────┐
│ PostgreSQL 16 DB       │             │ Redis 7 Cluster        │
│ (Container: db:5432)   │             │ (Container: redis:6379)│
└────────────────────────┘             └────────────────────────┘
```

---

## 2. Server Preparation (Ubuntu 24.04 LTS)

Execute initial server hardening commands on the DigitalOcean droplet:

```bash
# 1. Update system packages and install prerequisites
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git ufw fail2ban docker.io docker-compose-plugin nginx certbot python3-certbot-nginx

# 2. Configure Firewall (UFW)
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable

# 3. Enable Fail2Ban for SSH protection
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

---

## 3. Clone Repository & Environment Configuration

```bash
# Clone production Release Candidate branch
git clone https://github.com/noreply1fundnest-pixel/fundnest.git /var/www/fundnest
cd /var/www/fundnest

# IMPORTANT: Always checkout the exact Release Candidate tag for staging
git checkout v1.0.0-rc1

# Configure Environment Variables
cp .env.example .env
```

### Staging Environment Variables Checklist (`.env`)
- `NODE_ENV=production`
- `PORT=4000`
- `DATABASE_URL=postgresql://app_user:STRONG_STAGING_PASSWORD@db:5432/investment_platform?schema=public`
- `REDIS_HOST=redis`
- `REDIS_PORT=6379`
- `REDIS_PASSWORD=STRONG_REDIS_PASSWORD`
- `JWT_SECRET=SUPER_SECURE_RANDOM_JWT_SECRET_STRING_64_CHARS`
- `JWT_REFRESH_SECRET=SUPER_SECURE_RANDOM_REFRESH_SECRET_STRING_64_CHARS`
- `ENABLE_TXID_STUB=false`
- `SMTP_HOST=smtp.gmail.com`
- `SMTP_PORT=587`
- `SMTP_USER=notifications@yourdomain.com`
- `SMTP_PASS=app_specific_password`

---

## 4. Launching Staging Stack via Docker Compose

```bash
# Build and launch containers in detached mode
docker compose -f docker-compose.staging.yml up -d --build

# Run database migrations and seed administrative accounts
docker compose -f docker-compose.staging.yml exec api pnpm db:migrate
docker compose -f docker-compose.staging.yml exec api pnpm db:seed

# Check container health status
docker compose -f docker-compose.staging.yml ps
```

---

## 5. NGINX Reverse Proxy & SSL Setup

Create `/etc/nginx/sites-available/fundnest`:

```nginx
server {
    listen 80;
    server_name staging-api.yourdomain.com staging-app.yourdomain.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name staging-api.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/staging-api.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/staging-api.yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;

    location / {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable site and request SSL certificate:
```bash
sudo ln -s /etc/nginx/sites-available/fundnest /etc/nginx/sites-enabled/
sudo certbot --nginx -d staging-api.yourdomain.com -d staging-app.yourdomain.com
sudo systemctl reload nginx
```

---

## 6. Verification & Health Probes

```bash
# Verify API Health Probe
curl -i https://staging-api.yourdomain.com/api/health

# Verify Readiness Probe
curl -i https://staging-api.yourdomain.com/api/ready

# Verify Liveness Probe
curl -i https://staging-api.yourdomain.com/api/live
```

---

## 7. Rollback Strategy

In the event of a failed staging deployment:
```bash
# Revert to previous release tag
git checkout v0.9.0-rc1

# Re-deploy previous container image stack
docker compose -f docker-compose.staging.yml up -d --build
```
