# Line Stop Log

Web application for recording and reviewing machine downtime on production lines.

## Getting started

```
npm ci
npm run dev
```

Open http://localhost:3000.

When the application starts, it applies pending migrations and inserts sample downtimes if the database is empty.

| Command | Purpose |
|---|---|
| `npm run dev` | start the development server |
| `npm run build` | production build |
| `npm run start` | start the production build |
| `npm run lint` | lint |
| `npm run typecheck` | TypeScript check |
| `npm run db:migrate` | apply pending database migrations |
| `npm run db:seed` | insert sample downtimes into an empty database |
| `npm run db:reset` | delete all downtimes and load fresh sample data (development only) |
| `npm test` | run the automated tests |

## Validation

Validation protects the data. Every downtime that reaches the database must be complete, of the correct type and logically possible, because downtime durations are used to evaluate production lines. Wrong or incomplete records would give wrong durations and wrong conclusions.

Validation is done on three levels. The server comes first; the frontend repeats the same rules for the user:

| Level | Where | Purpose |
|---|---|---|
| Server | `zod` schemas used by the Server Actions and the API | The real protection: checks every request, whether it comes from the form, the API or anywhere else. Nothing is saved without passing it. |
| Frontend | the forms in the browser | Helps the user: shows immediately which field is wrong and why, before anything is sent. It can be bypassed, so it is never the only protection. |
| Database | `CHECK`, `NOT NULL` and `STRICT` constraints | Last line of defense for classic data integrity: correct types, required columns, allowed values and date format. |

The frontend and the server use the same `zod` rules and the same error messages, defined once in the shared domain code.

### Field rules

| Field | Required | Rules | Why |
|---|---|---|---|
| Line | yes | one of `1`, `2`, `3` | only these production lines exist |
| Start date | yes | valid date and time; cannot be in the future | a downtime can only be recorded after it has started |
| End date | no | empty means the downtime is still ongoing (shown as `Pending`); when set: valid date and time, after the start date, not in the future, at most 7 days after the start date | the end of a downtime cannot be before its start or before it actually happened, and a downtime longer than 7 days is treated as an input error |
| Cause | yes | one of: Mechanical failure, Material shortage, Overload, Quality issue, Planned maintenance, Other | causes must be consistent to compare downtimes |
| Comment | yes | not empty, at most 500 characters, must describe the selected cause | every downtime needs an explanation, and the limit keeps comments short and readable |

### Logical date rules

These rules apply everywhere a start or end date is entered: creating a downtime and closing a pending downtime.

- Start date cannot be in the future.
- End date cannot be in the future, because a downtime that has not ended yet is recorded without an end date (`Pending`).
- End date must be after the start date; equal or earlier is rejected. The shortest downtime is 1 minute.
- End date can be at most 7 days after the start date.
- An empty end date means the downtime is still ongoing (`Pending`).

An end date earlier than the start date is the only "past" restriction on the end date; any end date between the start date and now is valid.

### Overlapping downtimes on the same line

A production line can only be stopped once at a time, so downtimes on the same line can never overlap. Creating a downtime in a time range that is already taken is not allowed; creating a downtime in a free time range is allowed.

- A downtime covers the time from its start date to its end date. A pending downtime covers the time from its start date onwards, with no end.
- A line can have many downtimes on the same day, even only minutes apart, as long as they do not overlap.
- Downtimes that only touch are allowed: one ending at 10:00 and the next starting at 10:00.
- Downtimes on different lines never conflict.
- This rule needs the existing data, so it is checked only on the server. The error is shown on the form.

Examples for one line:

| Existing downtime | New downtime | Result | Why |
|---|---|---|---|
| 07:00 - 08:00 | 09:00 - 10:00 | allowed | the range 09:00 - 10:00 is free |
| 07:00 - 08:00 | 09:00 - pending | allowed | nothing exists from 09:00 onwards |
| 07:00 - 08:00 | 08:00 - 08:01 | allowed | touching at 08:00 is not an overlap; 1 minute is a valid duration |
| 08:00 - 10:00 | 09:00 - 10:00 | rejected | 09:00 - 10:00 is inside an existing downtime |
| 08:00 - 10:00 | 07:00 - 08:30 | rejected | 08:00 - 08:30 is taken |
| 09:00 - pending | 11:00 - 12:00 | rejected | a pending downtime covers everything from 09:00 onwards |
| 09:00 - pending | 07:00 - 08:00 | allowed | the range before 09:00 is free |

### Why a downtime cannot be created

The server rejects a new downtime, and the form shows the reason on the field, when:

- a required field is missing (line, start date, cause, comment);
- a value has the wrong type or is not an allowed value;
- the start date is in the future;
- the end date is in the future, not after the start date, or more than 7 days after it;
- the comment is longer than 500 characters;
- the time range overlaps an existing downtime on the same line.

### Closing a pending downtime

- Only a pending downtime can be closed. Closing sets its end date, which is required.
- The end date follows the logical date rules above: after the start date, not in the future, at most 7 days after the start date.
- The end date also cannot overlap another downtime on the same line.

### Cause and comment

The comment must describe the selected cause; for example, a `Mechanical failure` downtime must not have a comment about a material shortage. The meaning of free text cannot be checked reliably by software, so this is guided instead of enforced: the form shows an example comment for the selected cause, and the sample data always uses comments that match their cause.

## Time calculation

- **Duration** = end date - start date.
- **Pending downtime:** the end is taken as **now** wherever a duration is calculated (filters, summary). The downtime card shows `Pending` instead of a fixed duration.
- **Display:** under 60 minutes as minutes (`45 min`); 60 minutes or more as hours and minutes (`1:45h`, `26:05h`).

### Time inside a range (filters and summary)

When a time range (from, to) is selected:

- A downtime is included when any part of it falls inside the range, not only when it starts inside the range.
- Only the part of the downtime that falls inside the range is counted: counted time = min(end, to) - max(start, from).
- For a pending downtime, the end is now.

Example: range 08:00 - 12:00, downtime 07:00 - 09:00 → included, counted time 1:00h. Range 08:00 - 12:00, pending downtime since 11:00, now 14:00 → included, counted time 1:00h.

Without a range, the full duration is counted.

## Filters

- The downtime list and the summary can be filtered by line and by a time range (from, to). Both ends are optional.
- `From` cannot be after `To`; this is checked in the form and on the server.
- Results are always ordered newest first.

## Summary

The Summary page shows statistics for the current filters (line and time range), using the time rules above:

- number of downtimes and total downtime per line, with a progress bar;
- number of downtimes and total downtime per cause, with a progress bar;
- the same data as a table and as a separate chart.

Everything is sorted from the largest value down. The longest progress bar belongs to the largest value; the others are relative to it.

## Error feedback

- Every invalid field is shown in red with a message that says exactly what is wrong.
- Submitting an incomplete form marks every missing required field at once.
- Inputs only accept their own type: dropdowns for line and cause, date-time pickers for dates, and the comment field stops at 500 characters.
- An end date field (End date in the create form, To in the filters) stays disabled until its start date field (Start date, From) is filled in, so an end can never be entered without a start. Clearing the start clears and disables the end again.
- If the server rejects a request, its field errors are shown on the same fields in the same way.

## API status codes

The API uses standard HTTP status codes with their standard names:

| Status | Name | When |
|---|---|---|
| 200 | OK | successful read or close |
| 201 | Created | downtime created |
| 400 | Bad Request | invalid input; the body contains the field errors |
| 404 | Not Found | the downtime does not exist |
| 409 | Conflict | the downtime overlaps another downtime on the same line, or it is already closed |
| 500 | Internal Server Error | unexpected server error |

Error body: `{ "error": "<status name>", "message": "<what is wrong>", "fieldErrors": { ... } }` (`fieldErrors` only for 400 and 409).

## Database level

The database keeps only classic integrity rules: column types (`STRICT`), `NOT NULL` for line, start date and cause, the primary key, the allowed values for line and cause, and the ISO 8601 UTC date format. Business rules (dates in the future, end after start, 7 days, overlapping downtimes, comment length and comment required) live only on the server and are not duplicated in the database.

## Automated tests

At most 5 automated tests, chosen by `qa-agent` to cover the most important risks: application startup, build and production start, and validation. Run them with `npm test`.
