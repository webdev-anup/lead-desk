# Incidents



## 1. Late-night leads missing from summary

**How I found it:** I read `server/lib/digest.js` and saw that `end` had the `+05:30` offset but `start` did not. I wrote a test with TZ=UTC and a lead received at 2:00 AM IST. It failed (0 !== 1).

**Cause:** The code assumed the server clock was IST, but AWS Lambda uses UTC by default, even in ap-south-1. The summary window started at 5:30 AM IST, so leads from 12:00 to 5:30 AM were missed.

**Fix:** Added `+05:30` to `start` and corrected the comment.



## 2. Leads today counter resets to zero

**How I found it:** I read `server/app.js` and saw the counter was a variable in memory. I wrote a test with leads already in the database. It failed (0 !== 1).

**Cause:** Lambda runs several copies and shuts down idle ones. Each copy had its own counter, which started again from zero.

**Fix:** Removed the variable. `/api/stats` now counts today's leads (IST day) from the database.



## Other change: test script

`node --test test/` failed on my Node version (v25) with "Cannot find module", so I changed it to `node --test`.

## 4. Manager could see another team's leads
**How I found it:** I read `server/lib/access.js` and compared the code with the comment above it.
**Cause:** Managers got the same scope as admins (`1 = 1`). The lead detail and add-note routes had no permission check at all.
**Fix:** Limited managers to their team and applied `leadScope` to both routes.

## 5. Notes empty after migration
**How I found it:** I read `server/migrations/003_notes_content.sql` and wrote a test with a note created before the migration.
**Cause:** `WHERE content IS NOT NULL` matched no rows, because the new column was NULL everywhere.
**Fix:** Added migration 004 to copy `body` into `content` where it is NULL. 003 is unchanged because it already ran in production.

## 3. Leads list slow to load
**How I found it:** I read the `/api/leads` route and wrote a test counting queries: 42 for 20 leads.
**Cause:** Two extra queries per lead (N+1), each a ~10 ms network round trip.
**Fix:** One query with a join and a count subquery, plus an index on `notes.lead_id`.

## 6. Duplicate leads and thank-you emails
**How I found it:** I read the POST `/api/leads` route and wrote a test sending the same submission twice at once.
**Cause:** `submission_id` was saved but never checked, and the email was sent before the lead was saved.
**Fix:** Unique index on `submission_id`, `ON CONFLICT DO NOTHING`, and email only for a new lead. Migration 006 clears old repeated ids first without deleting leads. If the email fails, the lead is kept and the error is logged.
