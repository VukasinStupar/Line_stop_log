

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
