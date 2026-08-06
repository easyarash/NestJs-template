# NestJS Project Template

Reusable starting point for new NestJS projects: TypeORM/MySQL, RabbitMQ (pub/sub + request/reply),
Redis, SSE, JWT auth scaffolding, i18n (fa/en), Swagger, Docker, and CI-friendly tooling
already wired up.

## Quick start

```bash
git clone <this-template-repo> my-new-project
cd my-new-project
rm -rf .git && git init
cp .env.example .env.development
npm install
docker compose -f docker-compose.dev.yml up -d   # mysql, rabbitmq, redis
npm run start:dev
```

API available at `http://localhost:3000/api`, Swagger docs at `http://localhost:3000/api/docs`,
health check at `http://localhost:3000/api/health`.

## What's included

| Area | Location | Notes |
|---|---|---|
| Config + env validation | `src/config/` | Joi schema fails fast on missing/bad env vars |
| Database | `src/database/` | TypeORM MySQL setup, migration data source, `BaseEntity` |
| Common/cross-cutting | `src/common/` | Exception filter, response/logging interceptors, pagination DTO, `BaseCrudService`, JWT/roles guards |
| SSE | `src/common/sse/` | Generic Subject-based broadcaster keyed by job id — extend per feature |
| RabbitMQ | `src/rabbitmq/` | Publish + request/reply helpers over `@golevelup/nestjs-rabbitmq` |
| Redis | `src/redis/` | Simple get/set/del wrapper over ioredis |
| i18n | `src/i18n/` | `fa`/`en` locale files + Persian (Saturday–Friday) week utility |
| Health | `src/modules/health/` | `@nestjs/terminus` DB ping check |

## Adding a feature module

1. `nest g module modules/orders && nest g controller modules/orders && nest g service modules/orders`
2. Entity extends `BaseEntity` from `src/common/base.entity.ts`.
3. Service extends `BaseCrudService<YourEntity>` for standard list/find/create/update/remove,
   override only what's feature-specific.
4. Register the module in `src/app.module.ts`.

## Migrations

```bash
npm run migration:generate -- src/database/migrations/AddOrdersTable
npm run migration:run
npm run migration:revert
```

## Environment files

- `.env.example` — documented template, committed to git
- `.env.development` — local dev values, gitignored
- `.env.production` — used by `docker-compose.yml`, gitignored

## Deployment

`Dockerfile` is a multi-stage build (builder -> slim production image).
`docker-compose.yml` runs the app alongside MySQL/RabbitMQ/Redis — adapt the Nginx/HTTPS
layer per-server as needed (SSE endpoints need `proxy_buffering off` and a long
`proxy_read_timeout` on Nginx).

## TODO per new project

- [ ] Rename `package.json` name/description
- [ ] Update Swagger title in `src/main.ts`
- [ ] Decide which feature modules to scaffold first
- [ ] Point CI pipeline at the right GitHub org/runner
