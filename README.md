# Line Stop Log

Web application for recording and reviewing machine downtime on production lines.

## Getting started

```
npm ci
npm run db:migrate
npm run db:seed
npm run dev
```

Open http://localhost:3000.

When the application starts, it applies pending migrations and inserts sample downtimes if the database is empty, so `npm run db:migrate` and `npm run db:seed` are optional.

| Command | Purpose |
|---|---|
| `npm run dev` | start the development server |
| `npm run build` | production build |
| `npm run start` | start the production build |
| `npm run lint` | lint |
| `npm run typecheck` | TypeScript check |
| `npm run db:migrate` | apply pending database migrations |
| `npm run db:seed` | insert sample downtimes into an empty development database |
| `npm test` | run the automated tests |

## Validation

Validation protects the data. Every downtime that reaches the database must be complete, of the correct type and logically possible, because downtime durations are used to evaluate production lines. Wrong or incomplete records would give wrong durations and wrong conclusions.

Validation is done on three levels. Each level has its own purpose:

| Level | Where | Purpose |
|---|---|---|
| Frontend | the create form in the browser | Helps the user: shows immediately which field is wrong and why, before anything is sent. It can be bypassed, so it is never the only protection. |
| Server | `zod` schema used by the Server Action | The real protection: checks every request, whether it comes from the form or from anywhere else. Nothing is saved without passing it. |
| Database | `CHECK`, `NOT NULL` and `STRICT` constraints | Last line of defense for classic data integrity: correct types, required columns, allowed values and date format. |

The frontend and the server use the same rules and the same error messages, defined once in the shared domain code.

### Field rules

| Field | Required | Rules | Why |
|---|---|---|---|
| Line | yes | one of `1`, `2`, `3` | only these production lines exist |
| Start date | yes | valid date and time; cannot be in the future | a downtime can only be recorded after it has started |
| End date | no | empty means the downtime is still ongoing (shown as `Pending`); when set: valid date and time, after the start date, not in the future, at most 7 days after the start date | the end of a downtime cannot be before its start or before it actually happened, and a downtime longer than 7 days is treated as an input error |
| Cause | yes | one of: Mechanical failure, Material shortage, Overload, Quality issue, Planned maintenance, Other | causes must be consistent to compare downtimes |
| Comment | yes | not empty, at most 500 characters | every downtime needs an explanation, and the limit keeps comments short and readable |

### Logical date rules

These rules apply everywhere a start or end date is entered: creating a downtime and closing a pending downtime.

- Start date cannot be in the future.
- End date cannot be in the future, because a downtime that has not ended yet is recorded without an end date (`Pending`).
- End date must be after the start date; equal or earlier is rejected.
- End date can be at most 7 days after the start date.
- An empty end date means the downtime is still ongoing (`Pending`).

An end date earlier than the start date is the only "past" restriction on the end date; any end date between the start date and now is valid.

### Overlapping downtimes on the same line

A production line can only be stopped once at a time, so downtimes on the same line can never overlap.

- A downtime covers the time from its start date to its end date. A pending downtime covers the time from its start date onwards, with no end.
- A new downtime cannot be added to a line if its time overlaps any existing downtime on that line. Example: line 1 has a downtime from 08:00 to 10:00, so a new downtime from 09:00 to 10:00 on line 1 is rejected.
- While a line has a pending downtime, no other downtime can be added to that line until the pending one is closed.
- Downtimes that only touch are allowed: one ending at 10:00 and the next starting at 10:00.
- Downtimes on different lines never conflict.
- This rule needs the existing data, so it is checked only on the server. The error is shown on the form.

### Closing a pending downtime

- Only a pending downtime can be closed. Closing sets its end date, which is required.
- The end date follows the logical date rules above: after the start date, not in the future, at most 7 days after the start date.
- The end date also cannot overlap another downtime on the same line.

### Cause and comment

The comment must describe the selected cause; for example, a `Mechanical failure` downtime must not have a comment about a material shortage. The meaning of free text cannot be checked reliably by software, so this is guided instead of enforced: the form shows an example comment for the selected cause, and the sample data always uses comments that match their cause.

### Filters

- The downtime list can be filtered by line and by a time range (from, to).
- A downtime is included when its start date is within the range. Both ends are optional.
- `From` cannot be after `To`; this is checked in the form and on the server.
- Results are always ordered newest first.

### Error feedback

- Every invalid field is shown in red with a message that says exactly what is wrong.
- Submitting an incomplete form marks every missing required field at once.
- Inputs only accept their own type: dropdowns for line and cause, date-time pickers for dates, and the comment field stops at 500 characters.
- If the server rejects a request, its field errors are shown on the same fields in the same way.

### Database level

The database keeps only classic integrity rules: column types (`STRICT`), `NOT NULL` for line, start date and cause, the primary key, the allowed values for line and cause, and the ISO 8601 UTC date format. Business rules (dates in the future, end after start, 7 days, overlapping downtimes, comment length and comment required) live only on the server and are not duplicated in the database.
