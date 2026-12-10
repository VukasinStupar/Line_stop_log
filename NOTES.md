# Notes

## How long did you actually spend?

A little under 4 hours.

## Where did the AI get something wrong or go in a direction you did not want, and what did you do about it?

Quite a lot. One of the mistakes I did not like was that it moved most of the validation to the database, and it tried to convince me that, besides using the date picker, the user could also type the date and time, which I did not like.

I made sure that the default validation that normally belongs in the database stays in the database, and the rest is on the server, as you asked. I also added validation on the frontend, so that when the user enters something wrong they get a message and the request never reaches the server validation.

Other cases:

- **Acting before approval.** At the start I asked the AI not to do anything until I reviewed and approved it, but it immediately wrote the first agent file. I rejected the file and it waited from then on.
- **Business rules in the database.** The first migrations put business rules (end after start, maximum 7 days) into database `CHECK` constraints. I asked for classic integrity rules to stay in the database and business rules to move to the server, and the AI added a migration that removed them.
- **Typing dates.** For the `DD.MM.YYYY HH:mm` date format, the AI planned an input where the user can type the date and time and also pick it. I said the user must only pick it, because typing is not professional, and it was changed to picker only.
- **Too strict overlap rule.** The AI implemented "a line with a pending downtime cannot get any new downtime", which also blocked free time before the pending downtime. I clarified that only overlapping time ranges are forbidden, and the rule was changed.
- **End date in the past.** My rule "end cannot be in the past" was contradictory with the other date rules. The AI asked, and we agreed: the end must be after the start and not in the future.
- **QA too slow and fixing things itself.** The QA agent spent too much time on trivial checks and once reinstalled dependencies on its own. I told it to only start the app, test, and report concrete errors to the responsible agent, and its role was changed.

## Which parts did you write or change by hand, and why?

I did not change anything manually.

## What is unfinished, and what would you do next with one more day?

I think everything is done. The placeholders in the date pickers could maybe be tuned a little better, and the statistics could maybe be improved with more data and made clearer.
