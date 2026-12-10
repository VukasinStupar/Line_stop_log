# Line_stop_log - Project Documentation

## Purpose

Line_stop_log is a web application for recording and reviewing machine downtime on production lines in industrial manufacturing. Users record when a line stopped, when it started again, why it stopped and add a comment.

## Technology stack

| Area | Technology |
|---|---|
| Framework | Next.js (App Router) |
| Language | TypeScript (`strict`), JavaScript where needed |
| UI | React |
| Styling | Plain CSS only (global `.css` and CSS Modules) |
| Database | SQLite via `better-sqlite3` |
| Validation | `zod` |
| Package manager | npm |

Any dependency not listed here requires approval from the user. Development tools: `tsx` (runs TypeScript scripts) and ESLint.

The project uses **Next.js 16**, which has breaking changes compared to older versions. Before writing Next.js code, read `AGENTS.md` and the relevant guide in `node_modules/next/dist/docs/`. `cacheComponents` is enabled in `next.config.ts`.

## Current state

The base application is configured: Next.js, TypeScript, ESLint, SQLite connection (`src/db/client.ts`, WAL mode and foreign keys enabled) and the migration runner (`scripts/migrate.ts`, tracks applied migrations in the `schema_migrations` table). Migration `0001_create_downtimes.sql` creates the `downtimes` table (STRICT, CHECK constraints for line, cause, date format and end after start, indexes on `line, start_date` and `start_date`). Dates must be written exactly as JavaScript `toISOString()` produces them. No repositories, API routes or UI have been written yet.

`better-sqlite3` is pinned to version 12, which installs a prebuilt binary. Version 13 requires Python and C++ build tools for `npm ci` on Windows.

## Team and ownership

Every agent works only in its own layer. Changes outside your layer are requested through a proposal in `docs/agents/COMMUNICATION.md`. Proposals, never orders.

| Agent | Definition and permissions | Owns |
|---|---|---|
| `sqlite-agent` | `.claude/agents/sqlite-agent.md` | `db/migrations/`, `src/db/`, `scripts/migrate.ts` |
| `nextjs-agent` | `.claude/agents/nextjs-agent.md` | `src/app/api/`, `src/server/`, `src/domain/` |
| `frontend-agent` | `.claude/agents/frontend-agent.md` | `src/app/` (except `src/app/api/`), `src/components/`, all `.css` files |
| `qa-agent` | `.claude/agents/qa-agent.md` | `tests/` |

Project configuration files (`package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `.gitignore`, `AGENTS.md`) are changed only with the user's approval.

## Code rules (all agents)

- **English only.** Code, names, files, folders, routes, database objects, messages, UI text and communication entries are in English.
- **No comments** anywhere in the code, SQL or CSS.
- **Readable for humans.** Code must be easy to read and change by hand later. As simple as possible and as advanced as useful: advanced concepts are welcome when they make the code simpler, never as unnecessary complication.
- **Standard Next.js architecture.** App Router, file-based routing, Route Handlers for the API, Server Components by default, Client Components only where needed.
- TypeScript `strict`, no `any`.
- Parameterized SQL only.

## Folder structure

```
db/
  migrations/          numbered SQL migrations (0001_name.sql)
  line_stop_log.db     local database file (not committed)
scripts/
  migrate.ts           applies pending migrations
src/
  app/                 pages, layouts and global CSS
    api/               Route Handlers (REST API)
  components/          React components and their CSS Modules
  db/                  database connection and repositories
  domain/              domain types and constants shared by backend and frontend
  server/              services, validation schemas, Server Actions
tests/                 automated tests (at most 5)
docs/
  PROJECT.md           this document
  agents/
    COMMUNICATION.md   shared communication between agents
```

## Data model

### Downtime

A single stop of a production line.

| Field (TypeScript) | Column (SQLite) | Type | Rules |
|---|---|---|---|
| `id` | `id` | integer | primary key, auto increment |
| `line` | `line` | integer | required; one of `1`, `2`, `3` |
| `startDate` | `start_date` | text (ISO 8601, UTC) | required |
| `endDate` | `end_date` | text (ISO 8601, UTC) | nullable; `null` means the downtime is ongoing; when set, must be after `startDate` |
| `cause` | `cause` | text | required; one of the causes below |
| `comment` | `comment` | text | optional; free text |

### Downtime causes

| Value (stored) | Label (UI) |
|---|---|
| `mechanical_failure` | Mechanical failure |
| `material_shortage` | Material shortage |
| `overload` | Overload |
| `quality_issue` | Quality issue |
| `planned_maintenance` | Planned maintenance |
| `other` | Other |

The allowed lines and causes are defined once in `src/domain/` and enforced in the database with `CHECK` constraints.

### Time

Dates are stored in UTC as ISO 8601 text and shown to the user in local time.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | start the development server |
| `npm run build` | production build |
| `npm run start` | start the production build |
| `npm run lint` | lint |
| `npm run typecheck` | generate route types and run the TypeScript check |
| `npm run db:migrate` | apply pending database migrations |

## Open decisions

- Content of the automated tests (at most 5). Until defined, `qa-agent` does not write automated tests.
