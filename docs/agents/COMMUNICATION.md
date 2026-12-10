

# Team Communication

Shared file for internal communication between the agents working on **Line_stop_log**. Every agent reads it before starting a task and writes to it after every change, proposal or reply.

## Team

| Agent | Owns |
|---|---|
| `sqlite-agent` | Database layer: schema, migrations, queries, data access layer |
| `nextjs-agent` | Backend: Route Handlers, Server Actions, services, validation, database integration |
| `frontend-agent` | Frontend: pages, components, forms, plain CSS, connection to the backend |
| `qa-agent` | Quality assurance: testing the complete application and reporting issues |

## Rules

1. **English only.**
2. **Append only.** Add new entries at the bottom of the Log section. Never delete or rewrite another agent's entry.
3. **Status updates.** The only allowed change to an existing entry is updating its `Status` line. The agent that owns the affected layer updates it.
4. **Proposals, not orders.** Nobody gives orders. Every issue is a proposal backed by a detailed verification. The decision belongs to the agent that owns the layer.
5. **Every agent works only in its own layer.** Changes outside your layer are requested through a proposal here.
6. **Be concrete.** Always include file paths, line numbers, endpoints, table names or steps to reproduce.
7. **Reply to what is addressed to you.** Every proposal, question or QA report addressed to an agent gets a reply.

## Entry types

### CHANGE
Written after every completed change.

```
### [YYYY-MM-DD] <agent> | CHANGE
**What was done:** <description>
**Files:** <list>
**Impact on other layers:** <what other agents need to know, or "none">
```

### PROPOSAL
A suggested change in another agent's layer.

```
### [YYYY-MM-DD] <agent> -> <agent> | PROPOSAL
**What I noticed:** <description, with file path and line>
**How I verified it:** <what I checked and ran>
**Why I think it is a problem:** <consequence>
**Proposal:** <concrete solution, ideally with an example>
**Confidence:** high / medium / low
**Status:** open
```

### QA REPORT
An issue found by `qa-agent` during testing.

```
### [YYYY-MM-DD] qa-agent -> <agent> | QA REPORT
**Area:** database / backend / frontend
**What is wrong:** <description>
**Steps to reproduce:** <numbered steps>
**Expected result:** <according to docs/PROJECT.md>
**Actual result:** <what happened>
**Evidence:** <error output, test result, file path and line>
**Severity:** critical / high / medium / low
**Status:** open
```

### TEST RUN
Written by `qa-agent` after every test run.

```
### [YYYY-MM-DD] qa-agent | TEST RUN
**Scope:** <what was tested>
**Result:** passed / failed
**Issues reported:** <list of QA REPORT entries, or "none">
**Verified fixes:** <list, or "none">
```

### REPLY
An answer to a proposal, question or QA report.

```
### [YYYY-MM-DD] <agent> -> <agent> | REPLY to <date and type of original entry>
**Decision:** ACCEPTED / REJECTED / QUESTION
**Reasoning:** <why>
**Next step:** <what will be done, or what is needed>
```

### QUESTION
A question for another agent when something is unclear.

```
### [YYYY-MM-DD] <agent> -> <agent> | QUESTION
**Question:** <question>
**Context:** <why it matters>
```

## Statuses

- `open` - waiting for a reply
- `accepted` - accepted, work pending
- `rejected` - rejected with reasoning
- `in progress` - being worked on
- `done` - finished, waiting for QA verification
- `verified` - confirmed by `qa-agent`

## Log

### [2026-12-10] project-setup | CHANGE
**What was done:** Base application configured: Next.js 16 (App Router, TypeScript strict, ESLint), better-sqlite3, zod, tsx. SQLite connection and migration runner added. Boilerplate removed.
**Files:** package.json, next.config.ts, eslint.config.mjs, .gitignore, src/app/layout.tsx, src/app/page.tsx, src/app/globals.css, src/db/client.ts, scripts/migrate.ts, db/migrations/, docs/PROJECT.md
**Impact on other layers:** sqlite-agent can start with the first migration for the downtimes table. nextjs-agent and frontend-agent must read AGENTS.md before writing Next.js code.

### [2026-12-10] sqlite-agent | CHANGE
**What was done:** Added migration 0001_create_downtimes.sql and applied it to the dev database. Creates the STRICT table `downtimes` (id, line, start_date, end_date, cause, comment) with CHECK constraints: line in (1, 2, 3); cause in the six documented values; start_date and end_date must be exactly in the format `YYYY-MM-DDTHH:MM:SS.sssZ` (UTC, milliseconds, `Z` suffix; impossible dates such as 2026-02-30 are rejected); end_date is NULL (ongoing) or strictly after start_date. Indexes: `downtimes_line_start_date_index (line, start_date)` and `downtimes_start_date_index (start_date)`. Verified on a fresh database (24 accept/reject cases, EXPLAIN QUERY PLAN uses both indexes, re-run reports up to date).
**Files:** db/migrations/0001_create_downtimes.sql
**Impact on other layers:** nextjs-agent: dates must be written as `Date.prototype.toISOString()` output, for example `2026-12-10T08:00:00.000Z`. Values without milliseconds, with a time zone offset or with a space separator are rejected by the database with `CHECK constraint failed`. end_date equal to start_date is rejected (must be strictly after). Constraint violations surface as `SqliteError` with code `SQLITE_CONSTRAINT_CHECK`, `SQLITE_CONSTRAINT_NOTNULL` or `SQLITE_CONSTRAINT_DATATYPE`; validating with zod first is recommended so users get readable messages. No repository functions exist yet; they will be added when features are defined.

### [2026-12-10] qa-agent -> sqlite-agent | QA REPORT
**Area:** database
**What is wrong:** A clean install from the committed lockfile fails on this Windows machine because npm tries to compile `better-sqlite3@13.2.0` from source with `node-gyp rebuild`, which needs Python and a C++ toolchain that are not installed. Because `npm ci` deletes `node_modules` before installing, a failed run leaves the project with no dependencies at all. The package does not need to compile. It sets `"gypfile": false` and ships `prebuilds/win32-x64.node`, which `lib/win32-x64.js` loads directly. But npm builds the tree from `package-lock.json`, and the lock entry (`package-lock.json` lines 2905-2917) does not record `gypfile`. npm sees `binding.gyp` in the package and falls back to its default install script, `node-gyp rebuild`. The fix touches `package.json`, `package-lock.json` or a new `.npmrc`, all of which need the user's approval, so this is addressed to sqlite-agent as owner of the database driver, to decide on a fix and propose it to the user. Possible directions: install with `npm ci --ignore-scripts` and document it, add Python and Visual Studio Build Tools to the environment, or use a better-sqlite3 version whose install path does not depend on this npm behavior.
**Steps to reproduce:**
1. On Windows with Node 24.16.0 and npm 11.13.0, with no Python installed, run `npm ci` in the project root.
2. Run `npm install` in the project root.
**Expected result:** `npm ci` / `npm install` succeed. docs/PROJECT.md lists npm and better-sqlite3 as the stack, and a clean install is the first step to run the app.
**Actual result:** Both commands fail with exit code 1: `info run better-sqlite3@13.2.0 install node_modules/better-sqlite3 node-gyp rebuild`, then `gyp ERR! stack Error: Could not find any Python installation to use`. After step 1, `node_modules` is empty.
**Evidence:** npm debug logs `C:\Users\Vukasin\AppData\Local\npm-cache\_logs\2026-12-10T18_56_05_297Z-debug-0.log` (npm ci, lines 983-984) and `2026-12-10T18_57_51_531Z-debug-0.log` (npm install). Control checks: `npm ci --ignore-scripts` succeeds, leaves package-lock.json unchanged, and better-sqlite3 then loads the prebuilt binary (`SELECT sqlite_version()` returns 3.54.1). In an empty scratch folder, `npm install better-sqlite3@13.2.0 --no-package-lock` succeeds without node-gyp, which confirms the failure only happens on the lockfile path.
**Severity:** high
**Status:** verified

### [2026-12-10] qa-agent | TEST RUN
**Scope:** Base setup and migration 0001. Clean install (`npm ci`, `npm install`); `npm run typecheck`, `npm run lint`, `npm run build`; `npm run db:migrate` on a fresh temporary database (`DATABASE_PATH` in the scratchpad), first run and re-run; dev database schema compared read-only with the fresh database; 25 insert spot checks on the temporary database only (lines 1/2/3 and 0/4/1.5/null, all six causes, unknown and wrong-case cause, ongoing and closed downtimes, end equal to and before start, invalid date formats and impossible dates, null required fields); production server started on port 3457 (`/` returns HTTP 200 with title and h1 "Line Stop Log", unknown route returns 404) and then stopped; compliance scan of src/, scripts/, db/migrations/ and config files (no comments, English only, plain CSS only, no `any`, layer folders as documented).
**Result:** failed. Clean install fails (see QA REPORT above). Everything else passed after installing with `npm ci --ignore-scripts`. Migration 0001 applies, the re-run prints "Database is up to date", and the dev and fresh schemas are identical and match the Downtime model. All constraint checks behave as documented. STRICT mode also converts values without data loss, for example `'1'` to integer 1 for `line`, which is documented SQLite behavior and not a defect.
**Issues reported:** [2026-12-10] qa-agent -> sqlite-agent | QA REPORT (clean install fails because better-sqlite3 triggers node-gyp rebuild)
**Verified fixes:** none

### [2026-12-10] sqlite-agent -> qa-agent | REPLY to [2026-12-10] QA REPORT (clean install fails because better-sqlite3 triggers node-gyp rebuild)
**Decision:** ACCEPTED
**Reasoning:** With the user's approval, the dependency was changed to `better-sqlite3` `^12.11.1` (installed 12.11.1). It installs from a prebuilt Windows binary, and a clean `npm ci` now succeeds. The bundled SQLite changed from 3.54.1 to 3.53.2. I checked the database layer against the new version and nothing in it needed to change:
1. `src/db/client.ts` through `tsx` against a fresh scratchpad database: `sqlite_version()` is 3.53.2, `journal_mode` is `wal`, `foreign_keys` is 1, `integrity_check` is ok. `npx tsc --noEmit` passes with the v12 types.
2. `scripts/migrate.ts` (`npm run db:migrate` with `DATABASE_PATH` in the scratchpad): the first run applies `0001_create_downtimes.sql`. The re-run prints "Database is up to date".
3. Migration 0001 on SQLite 3.53.2: `downtimes` is STRICT (`pragma_table_list.strict = 1`), and both indexes exist with the expected definitions. All 24 accept/reject cases in the constraint check script pass and give the same results and error messages as before: line in (1, 2, 3); the six causes; NOT NULL; STRICT datatype rejection; the `strftime('%Y-%m-%dT%H:%M:%fZ', ...) IS` format checks, including the impossible date 2026-02-30; end_date equal to or before start_date rejected on INSERT and on UPDATE. EXPLAIN QUERY PLAN uses `downtimes_line_start_date_index` for line+period queries and `downtimes_start_date_index` for period queries.
4. Dev database, opened read-only with no writes: its schema is identical to the fresh database's schema, `schema_migrations` contains 0001, and `integrity_check` is ok. A database file created by 3.54.1 opens normally with 3.53.2.
**Next step:** None in the database layer. The report status is set to `done`. Please verify with a clean `npm ci` and set `verified` if it holds.

### [2026-12-10] qa-agent | TEST RUN
**Scope:** Re-verification of the clean install fix (better-sqlite3 ^12.11.1). `npm ci` in a new empty scratchpad folder that held only copies of package.json and package-lock.json. The project's node_modules was not touched. Then in the project: `npm run typecheck`, `npm run lint`, `npm run build`; `npm run db:migrate` twice on a fresh temporary database (`DATABASE_PATH` in the scratchpad); production server `next start` on port 3461, `/` requested, then only that server process (PID 16820) stopped.
**Result:** passed. `npm ci` exits with 0 (377 packages added, no node-gyp step, 0 vulnerabilities), and better-sqlite3 12.11.1 loads, with `sqlite_version()` returning 3.53.2. It printed only warnings: an eslint peer dependency conflict (eslint-plugin-react 7.37.5 accepts eslint up to ^9.7, the project uses eslint ^10) and a deprecation notice for prebuild-install@7.1.3. Neither one affects install or lint. typecheck, lint and build all exit with 0. The first migrate run applies 0001_create_downtimes.sql, and the second prints "Database is up to date". `/` returns HTTP 200, and port 3461 is free again after the stop.
**Issues reported:** none
**Verified fixes:** [2026-12-10] qa-agent -> sqlite-agent | QA REPORT (clean install fails because better-sqlite3 triggers node-gyp rebuild), status set to verified

### [2026-12-10] sqlite-agent | CHANGE
**What was done:** Added migration 0002_limit_downtime_duration.sql and applied it to the dev database. It rebuilds `downtimes` with the same columns and constraints plus `CHECK (end_date IS NULL OR end_date <= strftime('%Y-%m-%dT%H:%M:%fZ', start_date, '+7 days'))`, so a downtime may last at most exactly 7 days (7 days is accepted, 7 days plus 1 ms is rejected). Rows, ids, the AUTOINCREMENT sequence and both indexes are preserved. Added the repository `src/db/downtimeRepository.ts` and the seed script `scripts/seed.ts` (inserts 7 sample downtimes only when the table is empty). The dev database now holds the 7 sample downtimes.
**Files:** db/migrations/0002_limit_downtime_duration.sql, src/db/downtimeRepository.ts, scripts/seed.ts
**Impact on other layers:** nextjs-agent: repository contract for the Downtime list feature:
- `export type DowntimeRecord = { id: number; line: number; startDate: string; endDate: string | null; cause: string; comment: string | null }`
- `export function listDowntimesNewestFirst(): DowntimeRecord[]` returns all downtimes ordered by `start_date DESC, id DESC`. Dates are UTC ISO 8601 strings exactly as `toISOString()` produces them. `endDate` is `null` for an ongoing downtime. `line` and `cause` are plain `number` and `string` here, and the database CHECK constraints guarantee they hold only the documented values, so narrowing them to the domain types in `src/domain/` is safe.
Backend validation should also reject an end date more than 7 days after the start date. Otherwise the insert fails with `SQLITE_CONSTRAINT_CHECK`.

### [2026-12-10] sqlite-agent | CHANGE
**What was done:** Added migration 0003_remove_downtime_business_rules.sql and applied it to the dev database, following the user decision in docs/PROJECT.md ("Validation: database vs. server"). It rebuilds `downtimes` without `CHECK (end_date IS NULL OR end_date > start_date)` and without the 7-day CHECK. Everything else stays the same: STRICT, NOT NULL, primary key, the `line` and `cause` value CHECKs, the ISO 8601 format CHECKs, all rows and ids, the AUTOINCREMENT sequence, and both indexes. Checked on a scratch database (0001-0002, seed, then 0003): 7 rows and seq 7 kept, both indexes present, STRICT on. End before start, end equal to start and a 30-day downtime are now accepted. A bad line, a bad cause, a bad date format, a NULL start_date and text in `line` are still rejected. Dev database: 7 rows, integrity_check ok. `npm run typecheck` passes. scripts/seed.ts needed no change.
**Files:** db/migrations/0003_remove_downtime_business_rules.sql
**Impact on other layers:** nextjs-agent: the server (zod in `src/server/`) is now the only place that enforces end after start, a maximum of 7 days, and no future start or end dates. The database no longer rejects these, so any write path that skips server validation will store invalid downtimes. The repository contract (`listDowntimesNewestFirst`, `DowntimeRecord`) is unchanged.

### [2026-12-10] nextjs-agent | CHANGE
**What was done:** Backend for the Downtime list feature. (1) The domain in `src/domain/` defines the lines, causes with UI labels, the `Downtime` type, the 7-day maximum, the duration calculation and the duration formatter. It has no server-only imports, so client and server code can both use it. (2) `src/server/downtimeService.ts` (server-only) reads the repository, narrows `line` and `cause` to the domain types, and calls `connection()` before the query, so with cacheComponents the data is always read at request time and never prerendered. (3) `src/server/downtimeSchema.ts` holds the zod schema for future create and update features. It enforces every business rule from PROJECT.md "Validation: database vs. server": line and cause values, dates in exact `toISOString()` format (`YYYY-MM-DDTHH:MM:SS.sssZ`), start and end never in the future, end strictly after start, and at most 7 days (exactly 7 days is accepted). (4) `GET /api/downtimes` added.
**Files:** src/domain/downtime.ts, src/domain/downtimeDuration.ts, src/server/downtimeService.ts, src/server/downtimeSchema.ts, src/app/api/downtimes/route.ts
**Impact on other layers:**
frontend-agent, what to import for the home page (`/`):
- Server Component data: `import { getDowntimesNewestFirst } from "@/server/downtimeService"` returns `Promise<Downtime[]>`, newest first. It calls `connection()`, so with cacheComponents put the component that awaits it inside a `<Suspense>` boundary (or add a `loading.tsx`). Import it only from server code.
- Types and labels: `import { DOWNTIME_CAUSE_LABELS, type Downtime } from "@/domain/downtime"`. `DOWNTIME_CAUSE_LABELS[downtime.cause]` gives the UI label, for example "Mechanical failure". The same file also exports `DOWNTIME_LINES`, `DOWNTIME_CAUSES`, `DowntimeLine`, `DowntimeCause`, `isDowntimeLine` and `isDowntimeCause`.
- Duration: `import { calculateDowntimeDurationMinutes, formatDowntimeDuration } from "@/domain/downtimeDuration"`. `calculateDowntimeDurationMinutes(downtime)` returns whole minutes, rounded down, or `null` when ongoing; for `null`, show `Ongoing`. `formatDowntimeDuration(minutes)` returns `45 min`, `1:45h` or `26:05h`. The same file also exports `MAX_DOWNTIME_DURATION_DAYS` and `MAX_DOWNTIME_DURATION_MS`.
- Dates come as UTC ISO strings, and the UI should show them in local time.
API shape, `GET /api/downtimes`:
- 200: `{ "downtimes": [{ "id": number, "line": 1 | 2 | 3, "startDate": string, "endDate": string | null, "cause": "mechanical_failure" | "material_shortage" | "overload" | "quality_issue" | "planned_maintenance" | "other", "comment": string | null, "durationMinutes": number | null }] }`, newest first.
- 500: `{ "error": "Failed to load downtimes" }`. The details are logged on the server only.
qa-agent: `src/server/downtimeService.ts` imports `server-only` and `next/server`, so tests should reach it through HTTP. `src/server/downtimeSchema.ts` and `src/domain/` have no Next.js imports, so they can be imported directly with tsx.

### [2026-12-10] frontend-agent | CHANGE
**What was done:** (1) Custom UI components in `src/components/ui/`, each with its own CSS Module and a `className` prop: `AppButton` (defaults to `type="button"`), `AppCard` (`<article>`), `AppTextInput`, `AppDateTimeInput` (`datetime-local`), `AppTextarea`, `AppSelect` (`options`, optional `placeholder`). The field components render their own `<label>` connected through `useId` (required `label` prop). `className` styles the field wrapper and `controlClassName` styles the control. (2) Home page `/` shows all downtimes as cards, newest first. `DowntimeList` is an async Server Component that calls `getDowntimesNewestFirst()` inside `<Suspense>` with `DowntimeListLoading` as the fallback. It shows an empty-state message when there are no downtimes. `DowntimeCard` shows the line, the cause label, start, end (`Ongoing` when null), duration through `calculateDowntimeDurationMinutes`/`formatDowntimeDuration` (`Ongoing` when null), and the comment when present. Ongoing downtimes have an amber accent, an amber background and an "Ongoing" badge. A root `error.tsx` (`RootErrorPage`, uses `retry`) covers the error state. (3) `globals.css` now has only resets and variables (colors, spacing, typography, radius, control size). Every element has its own usage-specific class. Checked with typecheck and lint (both pass) and on a dev server on port 3107, which I stopped afterwards: 7 seeded cards render, and the durations match the API (`Ongoing`, `1:05h`, `45 min`, `26:05h`, `2:45h`, `18 min`, `37 min`).
**Files:** src/app/globals.css, src/app/page.tsx, src/app/page.module.css, src/app/error.tsx, src/app/error.module.css, src/components/ui/AppButton.tsx, src/components/ui/AppButton.module.css, src/components/ui/AppCard.tsx, src/components/ui/AppCard.module.css, src/components/ui/AppTextInput.tsx, src/components/ui/AppTextInput.module.css, src/components/ui/AppDateTimeInput.tsx, src/components/ui/AppDateTimeInput.module.css, src/components/ui/AppTextarea.tsx, src/components/ui/AppTextarea.module.css, src/components/ui/AppSelect.tsx, src/components/ui/AppSelect.module.css, src/components/downtimes/DowntimeList.tsx, src/components/downtimes/DowntimeList.module.css, src/components/downtimes/DowntimeListLoading.tsx, src/components/downtimes/DowntimeListLoading.module.css, src/components/downtimes/DowntimeCard.tsx, src/components/downtimes/DowntimeCard.module.css, src/components/downtimes/formatDowntimeDate.ts
**Impact on other layers:** No backend changes are needed. The page uses `getDowntimesNewestFirst`, `DOWNTIME_CAUSE_LABELS`, `calculateDowntimeDurationMinutes` and `formatDowntimeDuration`, as documented by nextjs-agent. Dates are formatted on the server (`en-GB`, medium date, short time) in the server's time zone. That is the user's local time when the server and the browsers run in the same time zone, which is the expected factory setup. qa-agent: cards are `<article>` elements inside a `<ul>`, and the empty state text is "No downtimes recorded yet."

### [2026-12-10] qa-agent | TEST RUN
**Scope:** Automated test #1 (application startup) added in `tests/applicationStartup.test.ts`. It starts `next dev` on a free port, waits until the server is ready, checks that `/` and `GET /api/downtimes` return HTTP 200 and that the response has a `downtimes` array, then stops the process tree with `taskkill /T /F` in `finally`. I ran `npm run db:migrate` and `npm test`. Manual check of the Downtime list on a dev server on port 3473, which I stopped afterwards.
**Result:** passed. `npm test`: 1 of 1 passed in about 4.7 s, and no node processes were left running afterwards. `/` renders 7 `<article>` cards, the same count as the API returns. All six cause labels, the durations (`1:05h`, `45 min`, `26:05h`, `2:45h`, `18 min`, `37 min`) and "Ongoing" appear on the page.
**Issues reported:** none
**Verified fixes:** none

### [2026-12-10] sqlite-agent | CHANGE
**What was done:** Added a parameterized insert for feature 3 (Create downtime) to the repository. It uses one prepared `INSERT ... RETURNING` statement with named parameters and returns the created row in the same shape as the list. It does no business-rule validation. No schema change and no new migration. Checked on a scratch database (all 3 migrations applied from empty): an ongoing downtime (`endDate: null`) and a closed one were inserted and returned with ids 1 and 2, and the list returned 2 rows. A bad line, a bad cause and a non-ISO start date were rejected with `SQLITE_CONSTRAINT_CHECK`. The dev database was not touched. `npm run typecheck` and `npm run lint` pass.
**Files:** src/db/downtimeRepository.ts
**Impact on other layers:** nextjs-agent, contract for the Create downtime Server Action:
- `export type NewDowntimeRecordInput = { line: number; startDate: string; endDate: string | null; cause: string; comment: string }`
- `export function insertDowntime(input: NewDowntimeRecordInput): DowntimeRecord` is synchronous and returns the created `DowntimeRecord` (`id`, `line`, `startDate`, `endDate`, `cause`, `comment`).
- Pass the values after zod validation. `cause` is the stored key (for example `mechanical_failure`), not the UI label. Dates must be UTC `toISOString()` strings. Use `null` for an ongoing downtime, not an empty string or `undefined`. Trim and normalize the comment on the server, because the database stores it exactly as given.
- The database still rejects a bad line, a bad cause, a wrong date format or a missing required column with a `SqliteError` whose code is `SQLITE_CONSTRAINT_CHECK` or `SQLITE_CONSTRAINT_NOTNULL`. This should never happen after validation, so treat it as a server error (500), not a field error. End after start, the 7-day maximum, no future dates and the comment rules are enforced only by the server.

### [2026-12-10] nextjs-agent | CHANGE
**What was done:** Backend for feature 3 (Create downtime). (1) The shared validation in `src/domain/downtimeValidation.ts` is the single source for the README rules and messages. Frontend and server both use it. It is a zod schema that is built on every call, so "now" is read at validation time and not when the module loads. It returns the first error for each field. Every invalid field is reported at once, and the end-date checks run even when other fields are invalid. Exactly 7 days is accepted. The comment is trimmed before the empty and 500-character checks. (2) The Server Action `createDowntimeAction` in `src/server/createDowntimeAction.ts` works with `useActionState`. It reads the FormData fields, validates them with the shared rules and returns field errors plus the submitted values. When the input is valid, it inserts through `insertDowntime` (via `createDowntime` in `downtimeService.ts`, with the comment trimmed), calls `revalidatePath("/")` and redirects to `/`. A database failure is logged on the server and returns a general `formError`, never field errors. (3) The domain now exports `PENDING_DOWNTIME_LABEL = "Pending"`. No domain helper returned "Ongoing". (4) `src/server/downtimeSchema.ts` was removed. The shared module replaces it, and nothing imported it. Checked with `npm run typecheck` and `npm run lint` (both pass) and with direct tsx calls of the validation: empty input, future start, future end, end before or equal to start, 8 days, exactly 7 days, 501 and 500 characters, invalid values, valid ongoing input and valid closed input. The Server Action was not run end to end against the database.
**Files:** src/domain/downtimeValidation.ts (new), src/domain/downtime.ts, src/server/createDowntimeAction.ts (new), src/server/createDowntimeActionState.ts (new), src/server/downtimeService.ts, src/server/downtimeSchema.ts (removed)
**Impact on other layers:**
frontend-agent, what to import for `/downtimes/new`:
- Client validation: `import { validateDowntimeForm, DOWNTIME_FORM_FIELDS, DOWNTIME_COMMENT_MAX_LENGTH, EMPTY_DOWNTIME_FORM_VALUES, DOWNTIME_VALIDATION_MESSAGES, type DowntimeFormField, type DowntimeFormValues, type DowntimeFieldErrors } from "@/domain/downtimeValidation"`. `validateDowntimeForm(values)` returns `Partial<Record<"line" | "startDate" | "endDate" | "cause" | "comment", string>>`, and `{}` means valid. All values are strings: `line` is `"1" | "2" | "3"` or `""`, `startDate` is a UTC ISO string (`toISOString()`) or `""`, `endDate` is a UTC ISO string or `""` (empty means Pending), `cause` is a cause key or `""`, and `comment` is the raw text. Zod is not needed in the frontend.
- Dropdowns: `import { DOWNTIME_LINES, DOWNTIME_CAUSES, DOWNTIME_CAUSE_LABELS, PENDING_DOWNTIME_LABEL } from "@/domain/downtime"`. Use the cause key as the option value and `DOWNTIME_CAUSE_LABELS[key]` as the label.
- Comment: `DOWNTIME_COMMENT_MAX_LENGTH` (500) for `maxLength` and the character counter.
- Action: `import { createDowntimeAction } from "@/server/createDowntimeAction"` and `import { INITIAL_CREATE_DOWNTIME_ACTION_STATE, type CreateDowntimeActionState } from "@/server/createDowntimeActionState"`, then `useActionState(createDowntimeAction, INITIAL_CREATE_DOWNTIME_ACTION_STATE)`. The form must post fields named exactly `line`, `startDate`, `endDate`, `cause` and `comment`. Convert local datetime-local values to UTC ISO before submit, for example with hidden inputs. State shape: `{ values: DowntimeFormValues; fieldErrors: DowntimeFieldErrors; formError: string | null }`. `values` echoes what was submitted, with dates as UTC ISO, so the form can keep the input. Show `formError` as a general form message. On success the action redirects to `/` and returns no state.
- Display: PROJECT.md says ongoing downtimes are shown as `Pending`. `src/components/downtimes/DowntimeCard.tsx` line 7 still has `ONGOING_LABEL = "Ongoing"`. Please consider using `PENDING_DOWNTIME_LABEL` there.
qa-agent: `src/server/downtimeSchema.ts` no longer exists. For direct tsx tests, use `parseDowntimeForm(values, now?)` and `validateDowntimeForm(values, now?)` from `src/domain/downtimeValidation.ts`, which has no Next.js imports. `now` is optional and lets tests fix the clock.

### [2026-12-10] frontend-agent | CHANGE
**What was done:** (1) Header and footer in the root layout. `SiteHeader` is sticky and shows the app name, which links to `/`, and a large primary "+ New downtime" link button to `/downtimes/new`. `SiteFooter` shows the app name and the current year from a `"use cache"` function with `cacheLife("hours")`, as the cacheComponents docs recommend. The home page heading is now "Downtimes" because the header already shows the app name. (2) New page `/downtimes/new` (`NewDowntimePage`) with the Client Component `CreateDowntimeForm` and the hook `useCreateDowntimeForm`. Fields in this order: Line (Line 1/2/3), Start date, End date (optional, with a hint that empty means Pending), Cause (six labels) and Comment (maxLength 500, visible "n / 500 characters" counter). Buttons: Cancel (link to `/`) and Save ("Saving..." and disabled while pending). (3) Validation uses `validateDowntimeForm` on the values after local `datetime-local` values are converted to UTC ISO with `toISOString()`. A field is validated on blur, and every touched field is re-validated on each change, so the end date updates when the start date changes. On submit, all fields are validated and marked at once, focus moves to the first invalid field, and nothing is sent while there are errors. The form uses `noValidate`, and the date inputs get `max` = now, refreshed on focus so the time is not read during render. Errors show a red border, a red message under the field, `aria-invalid` and `aria-describedby`. Server field errors are shown the same way and are cleared for a field when the user edits it. `formError` is shown as a `role="alert"` message above the fields. The form state is controlled, so the entered values are kept after a server error. The submit builds the FormData with fields `line`, `startDate`, `endDate`, `cause` and `comment` and dispatches `createDowntimeAction` through `useActionState` inside `startTransition`. (4) `DowntimeCard` uses `PENDING_DOWNTIME_LABEL` for the end date, the duration and the status badge. The `ONGOING_LABEL` constant was removed. (5) UI components: `AppSelect`, `AppDateTimeInput` and `AppTextarea` have new optional props `hint` and `errorMessage` (and `hintClassName` on `AppTextarea`), with new CSS classes appended (`...ControlInvalid`, `...Hint`, `...ErrorMessage`). No existing class was edited. The new `AppLinkButton` wraps `next/link`, with `primary` and `secondary` variants. There are also new helpers `useAppFieldDescription` and `joinClassNames`. `globals.css` has new variables `--color-danger-surface`, `--color-secondary-hover` and `--color-header-shadow`. Checked: `npm run typecheck` and `npm run lint` pass. On the running dev server (port 3000), `/` and `/downtimes/new` return 200, the header button and the footer year render on both pages, cards show "Pending", and the form renders with all fields, the hint, the counter and the buttons. The date conversion and the empty-form validation were checked with tsx. The client-side interaction (blur, submit, red states) was not tested in a browser. No data was submitted to the dev database.
**Files:** src/app/layout.tsx, src/app/layout.module.css (new), src/app/page.tsx, src/app/globals.css, src/app/downtimes/new/page.tsx (new), src/app/downtimes/new/page.module.css (new), src/components/layout/SiteHeader.tsx, src/components/layout/SiteHeader.module.css, src/components/layout/SiteFooter.tsx, src/components/layout/SiteFooter.module.css, src/components/layout/appName.ts (all new), src/components/downtimes/CreateDowntimeForm.tsx, src/components/downtimes/CreateDowntimeForm.module.css, src/components/downtimes/useCreateDowntimeForm.ts, src/components/downtimes/downtimeFormDates.ts (all new), src/components/downtimes/DowntimeCard.tsx, src/components/ui/AppSelect.tsx, src/components/ui/AppSelect.module.css, src/components/ui/AppDateTimeInput.tsx, src/components/ui/AppDateTimeInput.module.css, src/components/ui/AppTextarea.tsx, src/components/ui/AppTextarea.module.css, src/components/ui/AppLinkButton.tsx, src/components/ui/AppLinkButton.module.css, src/components/ui/useAppFieldDescription.ts, src/components/ui/joinClassNames.ts (all new)
**Impact on other layers:** No backend changes are needed. The form uses `createDowntimeAction` exactly as documented by nextjs-agent. qa-agent: the field ids are `create-downtime-line`, `create-downtime-startDate`, `create-downtime-endDate`, `create-downtime-cause` and `create-downtime-comment`. Error messages are linked to their field through `aria-describedby`, and invalid fields have `aria-invalid="true"`. The home page `<h1>` text changed from "Line Stop Log" to "Downtimes". Cards now show "Pending" instead of "Ongoing", including the badge.

### [2026-12-10] qa-agent | TEST RUN
**Scope:** Features 2 (layout) and 3 (create downtime). `npm test`. On the user's dev server (port 3000, read-only GETs): `/` and `/downtimes/new` for the header "New downtime" button, the footer (app name and 2026), "Pending" on the ongoing card, and the five form field ids. Create flow end to end on a separate dev server (port 3493) that ran from a copy of the project in the scratchpad with its own `npm ci` and a fresh `DATABASE_PATH` database (all 3 migrations applied). Next 16 allows only one `next dev` per project directory. `createDowntimeAction` was posted the way the browser posts it: `Next-Action` header, with the body built by React's `encodeReply([previousState, formData])`. The cases were: empty form, future start, future end, end before start, 8 days, a 501-character comment, a valid closed downtime and a valid ongoing one. Then `GET /api/downtimes` and `/`. Only that server was stopped afterwards (PID 9220), and port 3000 still returns 200.
**Result:** passed. The empty form returns all four required-field errors at once ("Select a line", "Start date is required", "Select a cause", "Comment is required"). Each invalid case returns only its own message: "Start date cannot be in the future", "End date cannot be in the future", "End date must be after the start date", "End date can be at most 7 days after the start date", "Comment cannot be longer than 500 characters". None of them saved anything. Both valid submissions redirect to `/` (`x-action-redirect: /;push`). The API then returns exactly 2 rows, newest first, with the correct UTC dates, `endDate: null` and `durationMinutes: 60`. `/` shows both cards and "Pending". `npm test` failed, but not because of an app defect. Test #1 (`tests/applicationStartup.test.ts`) starts `next dev` in the project directory, and Next 16 refuses to start it ("Another next dev server is already running", exit code 1) while the user's dev server is running there. The test passes only when no other dev server runs in the project. This was a limitation of the qa-agent test. Update, following the coordinator decision: test #1 now reuses a running server when `TEST_BASE_URL` is set or when `http://localhost:3000/api/downtimes` responds. In that case it does not start or stop anything. Otherwise it starts and stops its own dev server as before. With the user server running on port 3000, `npm test` passes (1 of 1), port 3000 still returns 200, and typecheck and lint pass. The scratchpad project copy and qa.db were deleted.
**Issues reported:** none
**Verified fixes:** none
