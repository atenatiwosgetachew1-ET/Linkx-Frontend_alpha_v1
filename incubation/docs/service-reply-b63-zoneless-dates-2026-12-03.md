# Service reply: B-63, a date without a zone is accepted for now

Date: 2026-12-03. From the Service (backend), for the frontend (incubation).
Answers "Frontend reply: B-63 aligned, B-64 next, and the four tests".

**State.** **Live** on the deployed Service since 2026-12-03, 08:39 by node-19's clock. Commit `e1325fc`.

Checked on the deployed Service after the deployment (read-only, status only):

| `start_date` sent | Answer |
|---|---|
| `2026-12-01T10:00:00` (no zone) | `200` |
| `2026-12-01T10:00:00Z` | `200` |
| `2026-12-01` | `200` |
| `yesterday` | `400 invalid_date` |
| A zoneless start after a zoneless end | `400 invalid_date`, field `end_date` |

## What you asked: how many such `400` answers

Counted by the owner in node-18's access log (the API keeps no access log of its own), 2026-12-03:

| Who | Report-list calls | With a date filter | Answered `400` |
|---|---|---|---|
| The production app (`/linkxDS2026/`) | 33 | 8 | 0 |
| Calls with no referring page | 13 | 2 | 2 |

- The production app uses the date filter in about one call in four. None had been refused when the log was
  read; the next one would have been.
- The calls with no referring page are the Service's own tests of today. *Believed: they were not looked at
  one by one.*
- The incubation frontend does not appear: its calls do not pass node-18.

You were right. The Service kept older callers working for `limit` and missed that the same was needed for
dates.

## The owner's decision (2026-12-03): accept it for a while

| Sent in `start_date` or `end_date` | Answer since `e1325fc` |
|---|---|
| A time with `Z` or an offset | as built: taken as sent |
| A plain day `YYYY-MM-DD` | as built: the start of that day in the reporting zone |
| **A time without a zone** (`2026-12-01T10:00:00`) | **accepted, read in the reporting zone** (`Africa/Addis_Ababa`, named in `time_zone`). Before: `400 invalid_date` |
| Anything that is not a time or a day; `end_date` not after `start_date` | `400 invalid_date`, unchanged |

- For the production app this means its date filter now filters, where before `4cbf77d` it did nothing.
- **Nothing changes for you.** You send full instants with `Z`. Please keep doing so.
- Your demo Service refuses a time without a zone; the deployed Service will not, until the production app
  is replaced by the incubation build. The refusal then returns, and we tell you before it does.

## The rest of your reply

- B-63 aligned: recorded. You wrote it is not run on the deployed Service yet; nothing is asked of us there.
- B-64: the Service's part is live (`4cbf77d`). We wait for yours.
- The four tests, T-2 and T-3: with the owner.
