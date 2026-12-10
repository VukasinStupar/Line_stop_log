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

The base application is configured: Next.js, TypeScript, ESLint, SQLite connection (`src/db/client.ts`, WAL mode and foreign keys enabled) and the migration runner (`scripts/migrate.ts`, tracks applied migrations in the `schema_migrations` table). Migration `0001_create_downtimes.sql` creates the `downtimes` table (STRICT, CHECK constraints for line, cause, date format and end after start, indexes on `line, start_date` and `start_date`). Dates must be written exactly as JavaScript `toISOString()` produces them. Migrations `0002` and `0003` added and then removed the business-rule CHECKs, which now live only in server validation. Feature 1 (Downtime list) is implemented.

`better-sqlite3` is pinned to version 12, which installs a prebuilt binary. Version 13 requires Python and C++ build tools for `npm ci` on Windows.

## Team and ownership

Every agent works only in its own layer. Changes outside your layer are requested through a proposal in `docs/agents/COMMUNICATION.md`. Proposals, never orders.

| Agent | Definition and permissions | Owns |
|---|---|---|
| `sqlite-agent` | `.claude/agents/sqlite-agent.md` | `db/migrations/`, `src/db/`, `scripts/migrate.ts`, `scripts/seed.ts`, `scripts/reset.ts`, `src/instrumentation.ts` |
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
- **Unique names.** No two files, components, functions, types or CSS classes in the project share the same name. Before naming something, search the project to make sure the name is not taken. This avoids confusion and redundancy.

## UI rules

### Custom components

All basic UI elements are custom components in `src/components/ui/`, and every page uses them instead of raw HTML elements: button, select (dropdown), text input, date-time input, textarea, card. Each component is built once and reused; it accepts a `className` so every usage can be styled independently.

### CSS rules

- `src/app/globals.css` contains only resets and CSS variables (colors, spacing, typography, radius). No element or component styles.
- Every component has its own CSS Module with its own classes.
- Every usage of a component gets its own specific class named after where it is used, for example `.downtimeCardTitle` or `.downtimeListRefreshButton`. Styles are never shared between different elements, so changing one button never changes another button elsewhere.
- To change the look of an element, add a new class at the end of the file and use it, or delete the old class and add a new one. Never edit a class that other elements depend on.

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
| `startDate` | `start_date` | text (ISO 8601, UTC) | required; business rules below |
| `endDate` | `end_date` | text (ISO 8601, UTC) | nullable; `null` means the downtime is ongoing; business rules below |
| `cause` | `cause` | text | required; one of the causes below |
| `comment` | `comment` | text | nullable in the database (older records); required for new downtimes by server validation, at most 500 characters |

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

### Validation: database vs. server

- **Database (classic integrity only):** column types (`STRICT`), `NOT NULL`, primary key, allowed values for `line` and `cause`, and the ISO 8601 date format.
- **Server (business rules, `zod`):**
  - all fields required except `endDate`; `comment` required, not empty, at most 500 characters;
  - `startDate` can never be in the future;
  - `endDate` can never be in the future;
  - `endDate` must be after `startDate`;
  - a downtime can last at most 7 days.
- **Frontend:** the same rules, checked in the browser before submit, with the same messages.

The rules and their messages are defined once in `src/domain/` and used by both the server and the frontend. Business rules are never duplicated in the database.

**`README.md` is the source of truth for all validation rules and the reasons behind them.** Every change to validation must be reflected there (proposed through the communication file).

### Downtime duration

- Duration = `endDate - startDate`.
- A downtime can last at most **7 days**. This is enforced by server validation.
- Display format:
  - under 60 minutes: minutes, e.g. `45 min`;
  - 60 minutes or more: hours and minutes, e.g. `1:45h`, `26:05h` (minutes always two digits).
- An ongoing downtime (`endDate` is `null`) has no duration; the UI shows `Pending` instead of the end date and the duration.
- The calculation and formatting live once in `src/domain/` and are reused everywhere.

## Features

### 1. Downtime list

- The home page (`/`) shows all downtimes as cards, newest first.
- Each card shows every field except `id`: line, start date, end date (or `Pending`), cause (UI label), comment (if any) and the calculated duration.
- The page handles the empty state (no downtimes yet).
- API: `GET /api/downtimes` returns the same list as JSON.

### 2. Layout: header and footer

- Every page has a header and a footer (in the root layout).
- Header: application name (link to `/`) and a prominent, user-friendly **New downtime** button that opens the create form. It is the most visible action in the app.
- Footer: application name and the current year.

### 3. Create downtime

- Route: `/downtimes/new`, a form page opened by the **New downtime** button.
- Fields:
  - Line: dropdown with `1`, `2`, `3` (required);
  - Start date: date-time input (required);
  - End date: date-time input (optional; empty means the downtime is ongoing and is shown as `Pending`);
  - Cause: dropdown with the six causes (required);
  - Comment: textarea (required, at most 500 characters, with a visible character counter).
- Validation follows `README.md`. Frontend validation runs on field change/blur and on submit; every invalid field turns red and shows a message saying exactly what is wrong; submitting an incomplete form marks all missing fields at once.
- Dates are entered in the user's local time and sent to the server as UTC ISO strings (`toISOString()`).
- Saving uses a Server Action. On server validation errors, the field errors are shown on the same fields. On success, the user is redirected to `/` and the new downtime appears in the list.
- Cancel returns to `/` without saving.
- The server rejects a downtime only when its time range overlaps another downtime on the same line (`README.md`, "Overlapping downtimes on the same line"). A pending downtime blocks only the time from its start onwards; the free time before it can still be used. A line can have many downtimes per day, even 1 minute long.
- When a cause is selected, the comment field shows an example comment for that cause, to guide the user to a comment that matches the cause.

### 3a. End date enabled only after start date

- Wherever a start and an end date are entered together (create form: Start date / End date; filters: From / To), the end field is disabled until the start field has a value.
- When the start field gets a value, the end field becomes enabled. Its minimum is the start value.
- When the start field is cleared, the end field is cleared and disabled again.
- The disabled end field shows a short hint, e.g. "Enter the start date first".
- The close form has a fixed start date, so its End date field is always enabled.

### 3b. No leftover input

- Forms (create, close) never keep entered values after the user leaves them: clicking Cancel, using a header link, the browser back button or any other navigation. When the user comes back, the form is empty with no errors.
- Filters belong to the page where they were set. Leaving the page clears the previous search: coming back to `/` or `/summary` (by link or by the back button) shows the unfiltered view with an empty filter bar. Filters stay only while the user remains on the same page (Apply, reload).
- Note: Next.js 16 with `cacheComponents` keeps recently visited pages alive in the background (React `Activity`), which preserves their state; this must be reset explicitly.

### 3c. Date-time input format

- Every date-time input (create: Start/End; close: End; filters: From/To) shows its placeholder and value as `DD.MM.YYYY HH:mm` (24-hour), e.g. `09.12.2026 14:05`, regardless of the browser or operating system language.
- The user can only pick the date and time from a picker; typing is not possible. Optional values (End date, filters) can be cleared.
- Implemented once in the custom `AppDateTimeInput` component.

### 4. Ordering

Everything in the application that lists downtimes is ordered newest first (by start date) by default, including filtered results.

### 5. Close a pending downtime

- Clicking a pending downtime card opens `/downtimes/[id]/close`, a form that shows the downtime (line, start, cause, comment) and one required field: End date (date-time input).
- Validation follows `README.md`, "Closing a pending downtime". Same error feedback as the create form.
- Saving uses a Server Action; on success the user is redirected to `/` and the card shows the end date and duration.
- Closed downtimes are not clickable. Opening the route for a closed or unknown downtime shows a clear message with a link back to `/`.

### 6. Filters

- Above the list on `/`: Line dropdown (All, 1, 2, 3), From and To (date-time inputs), Apply and Clear buttons.
- Filters are kept in the URL search params (`?line=2&from=...&to=...`) so a filtered view can be shared and survives reload.
- Rules per `README.md`, "Filters" and "Time inside a range": a downtime is included when any part of it falls inside the range (pending = until now). Invalid filters show red fields with messages, the same way as the forms.
- `GET /api/downtimes` accepts the same `line`, `from` and `to` query params.
- An empty result shows a message that no downtimes match the filters.

### 7. Database initialization and sample data

- On application start (Next.js `src/instrumentation.ts`, Node.js runtime only), pending migrations are applied and sample data is inserted if the `downtimes` table is empty.
- Sample data is relative to the current time (never in the future), follows every validation rule (no overlaps per line, at most one pending downtime per line, every downtime has a comment that clearly matches its cause), and includes several downtimes on the same line on the same day.
- `npm run db:migrate` and `npm run db:seed` use the same code.
- `npm run db:reset` (`scripts/reset.ts`, development only) deletes all downtimes and loads fresh sample data through the same seed code.

### 8. API with standard status codes

- REST endpoints next to the Server Actions, using the same services and `zod` validation:
  - `GET /api/downtimes` (filters), `POST /api/downtimes` (create, 201), `GET /api/downtimes/[id]` (200 / 404), `PATCH /api/downtimes/[id]` with `{ endDate }` to close a pending downtime (200 / 400 / 404 / 409).
- Status codes and error body exactly as in `README.md`, "API status codes": standard names (`Bad Request`, `Not Found`, `Conflict`, `Internal Server Error`), nothing invented.

### 9. Summary (statistics)

- A **Summary** button in the header opens `/summary`.
- The page uses the same filter bar as `/` (line, from, to; same URL params) and the time rules from `README.md`, "Time calculation" and "Time inside a range": only the time inside the range is counted; a pending downtime counts until now.
- Sections:
  - totals: number of downtimes and total downtime time;
  - per line: number of downtimes and total time, each row with a progress bar;
  - per cause: number of downtimes and total time, each row with a progress bar;
  - the same data as a table and as a separate chart (bar chart in plain SVG/CSS, no chart library).
- Every list is sorted from the largest value down. The progress bar of the largest value is full width; the others are relative to it.
- Empty state when nothing matches.

### 10. Design

- Modern, clean industrial design suited for Grundfos: calm Scandinavian look, white and light grey surfaces, a strong blue as the primary color, clear typography, generous spacing, high contrast for the factory floor. No logos or trademarks.
- Fully responsive: phone, tablet and desktop.
- Plain CSS only, following the CSS rules above.

## Automated tests

At most 5 tests in total. `qa-agent` chooses the most important ones; they must cover at least application startup, build and production start, and validation.

| # | Test | Status |
|---|---|---|
| 1 | Application startup: `/` and `GET /api/downtimes` respond with HTTP 200 | `tests/applicationStartup.test.ts` |
| 2 | Production build and start on an empty database: migrations and sample data applied, all pages respond with 200 | `tests/productionServer.test.ts` |
| 3 | Create: every overlap example from `README.md` (201 / 409) | `tests/productionServer.test.ts` |
| 4 | Validation: invalid fields give 400 on the right field; close gives 200 / 404 / 409 | `tests/productionServer.test.ts` |
| 5 | Summary: only time inside the range is counted, pending counts until now | `tests/productionServer.test.ts` |

Tests are written by `qa-agent` in `tests/` with the Node.js built-in test runner (`node:test`) run through `tsx`, and are run with `npm test`.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | start the development server |
| `npm run build` | production build |
| `npm run start` | start the production build |
| `npm run lint` | lint |
| `npm run typecheck` | generate route types and run the TypeScript check |
| `npm run db:migrate` | apply pending database migrations |
| `npm run db:seed` | insert sample downtimes into the development database |
| `npm run db:reset` | delete all downtimes and load fresh sample data (development only) |
| `npm test` | run the automated tests |
