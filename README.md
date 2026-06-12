# @lifecare/api

NestJS backend for the LifeCare Specialist Hospital site.

- Runs on `http://localhost:4000` with global prefix `/api`
- Swagger docs at `http://localhost:4000/api/docs`
- PostgreSQL 18 + Prisma · JWT auth + RBAC (PATIENT / DOCTOR / ADMIN) — see the plan/backlog

## Database (no Docker)

The app uses an **isolated project-local PostgreSQL instance** so it never
collides with any system Postgres:

- Data directory: `api/.pgdata` (git-ignored)
- Port: **5433** · Auth: `trust` (local dev only) · DB/role: `lifecare`
- Not a Windows service — start it manually after a reboot.

```powershell
npm run db:start    --workspace api   # start the local instance
npm run db:status   --workspace api   # check it
npm run db:stop     --workspace api   # stop it
```

`DATABASE_URL` in `api/.env` points at this instance. To use your own
PostgreSQL server instead, just edit `DATABASE_URL`.

## Prisma

```powershell
npm run prisma:migrate  --workspace api   # create/apply a dev migration
npm run prisma:generate --workspace api   # regenerate the client
npm run prisma:studio   --workspace api   # browse data
npm run prisma:seed     --workspace api   # seed (added in Epic 4)
```

## Run the API

```powershell
npm run db:start  --workspace api   # ensure Postgres is up
npm run dev:api                     # from repo root (watch mode)
```

Health checks: `GET /api/health` and `GET /api/health/db`.
