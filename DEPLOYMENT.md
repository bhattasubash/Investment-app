# Deployment Configuration

## Vercel projects

Configure both the `web-app` and `admin-panel` Vercel projects with the following environment variable for Production, Preview, and Development as appropriate:

```text
BACKEND_API_URL=https://<your-deployed-backend-domain>
```

The value must be the public origin of the deployed NestJS API, without a trailing `/api`. For example:

```text
BACKEND_API_URL=https://api.example.com
```

The Next.js applications proxy browser requests from `/api/*` to `${BACKEND_API_URL}/api/*`. This keeps authentication cookies same-origin with the Vercel app and prevents production browsers from trying to call `localhost`.

`NEXT_PUBLIC_API_URL` is optional. Leave it unset to use the same-origin `/api` proxy. If it is set, use `/api` or a public API origin, never `localhost` in a deployed environment.

Set the Vercel project Root Directory to the matching application directory:

- `apps/web-app`
- `apps/admin-panel`

Use the repository build command for the selected project, or the equivalent Vercel framework build configuration.

## Backend environment

Configure the deployed backend with:

```text
WEB_APP_URL=https://<deployed-web-app-domain>
ADMIN_PANEL_URL=https://<deployed-admin-panel-domain>
BACKEND_API_URL=https://<deployed-backend-domain>
```

These origins must match the deployed URLs exactly, including the scheme and port when applicable. Keep SMTP, database, Redis, JWT, and storage secrets configured in the backend deployment environment; do not commit those values to the repository.

After changing Vercel environment variables, trigger a new deployment because `BACKEND_API_URL` is read while Next.js builds the rewrite configuration.
