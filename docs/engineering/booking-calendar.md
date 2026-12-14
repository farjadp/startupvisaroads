# Own booking on /fa/book-meeting → Google Calendar

Spec: `design/silk-road/specs/19-1-booking-flow.md` (phase 2, option B1).
Visitors answer three questions, pick a time on our calendar, give their
details and confirm. The server creates the event in Google Calendar through
an Apps Script web app. Google sends the invitation with the Meet link. Until
the steps below are done, the page shows Google's appointment frame
(template 08), exactly as before.

## How it works

| Part | File |
|---|---|
| Slots, create, cancel, all rules | `lib/booking/service.ts` (+ `slots.ts`, `time.ts`, `config.ts`) |
| Validation (zod) | `lib/booking/schema.ts` |
| Google bridge / dev mock | `lib/booking/calendar.ts` → `scripts/booking-calendar/Code.gs` |
| Storage | Prisma `Booking` (both schemas), migration `20261214160000_booking` |
| Slots API | `GET /api/booking/slots` |
| Create / view / cancel | server actions in `app/[locale]/(public)/book-meeting/actions.ts` |
| Page | `components/silk-road/booking/own/*`, wired in `SrBookMeeting.tsx` |
| Admin list | `/admin/bookings` (contact details live only here) |
| Purge | `GET /api/cron/booking-purge` (Bearer `CRON_SECRET`) |

Mode (`bookingMode` in `lib/booking/config.ts`):

- **bridge**: production with `BOOKING_CALENDAR_URL` and `BOOKING_CALENDAR_SECRET` set.
- **mock**: development and tests. It uses an in-memory calendar, never calls Google, never posts to Telegram and never sends email.
- **off**: production without the two values, with `BOOKING_DISABLED=1`, or with no signing key of at least 16 characters (`BOOKING_TOKEN_SECRET`, else `LINK_SIGNING_SECRET`, else `JWT_SECRET`). The page shows Google's frame.

If the bridge fails at run time, the page offers to retry, Google's frame and Telegram. It never shows a dead end.

Double booking is prevented four ways:

1. Fresh free/busy is checked at confirm time.
2. The database refuses an overlapping live booking.
3. A unique `slotLock` column stops two server instances from taking the same slot.
4. The Apps Script re-checks free/busy under `LockService`.

Retries are safe because of the idempotency key (`requestId` → private extended property on the event).

## Switch it on (Farjad)

1. **Apps Script.** Sign in to script.google.com as the account that owns the consultation calendar.
   - Create a new project named "VisaRoads booking" and paste `scripts/booking-calendar/Code.gs` into it.
   - Under Services (+), add **Google Calendar API** with the identifier `Calendar`.
   - Run `setup()` once and authorise it. The log shows the free/busy for the next day and `SECRET=…`.
   - Optional: run `testCreateAndCancel()` after putting a second address of your own in it. It creates an event and cancels it straight away.
   - Optional: set the script property `BUSY_CALENDARS` to other calendar ids, separated by commas. Their busy times will block slots too.
   - Deploy as a web app: Deploy → New deployment → Web app, with Execute as **Me** and Who has access **Anyone**. Copy the `/exec` URL.
2. **Cloud Run env** (service `startupvisaroads`, project `visaroads-website`, europe-west1):
   - `BOOKING_CALENDAR_URL`: the `/exec` URL.
   - `BOOKING_CALENDAR_SECRET`: the SECRET from the log.
   - `BOOKING_TOKEN_SECRET`: a new random string of at least 32 characters, used to sign the cancel links. If unset, the code falls back to `LINK_SIGNING_SECRET`, then to `JWT_SECRET`.
   - Optional: `BOOKING_FROM_EMAIL`, for our own email on top of Google's. It is only sent when Resend is configured.
3. **Availability.** These are DEFAULTS that you need to confirm. Set the variable to change one.

   | Variable | Default |
   |---|---|
   | `BOOKING_TZ` | `America/Toronto` |
   | `BOOKING_DAYS` | `mon,tue,wed,thu,fri` |
   | `BOOKING_HOURS` | `09:00-17:00` (last start 16:00) |
   | `BOOKING_SLOT_MIN` | `60` |
   | `BOOKING_STEP_MIN` | same as slot |
   | `BOOKING_BUFFER_MIN` | `15` around each busy time |
   | `BOOKING_NOTICE_HOURS` | `24` |
   | `BOOKING_MAX_DAYS` | `21` |
   | `BOOKING_RETENTION_MONTHS` | `12` after the meeting |

4. **Database.** The migration `20261214160000_booking` only adds a table. It runs by itself at boot (`docker-entrypoint.sh` → `prisma migrate deploy`), and nothing else is needed.
5. **Purge.** Add a daily Cloud Scheduler job: `GET https://<cloud-run-url>/api/cron/booking-purge` with `Authorization: Bearer $CRON_SECRET`.
6. **Check.** Open `/fa/book-meeting` and book a slot with your own second address. Then check four things:
   - the event and the invitation arrived;
   - Telegram got the notice;
   - `/admin/bookings` shows the row;
   - the cancel link in the invitation cancels the event.

To turn it off again, set `BOOKING_DISABLED=1`. Google's frame comes back at once and the data stays.

## Privacy

- Google receives only the name and the email, both needed for the invitation. The event description holds the reference and the manage link, never the answers, the note or the phone numbers.
- The Telegram notice carries the reference, the times, the first name and the three answers. It says only whether a note exists. It carries no email, phone, WhatsApp or Telegram id.
- Analytics events (`booking_step`, `booking_confirmed`, `booking_failed`, `booking_fallback`, `booking_cancelled`) carry only step numbers and outcomes.
- The cancel link uses a signed token in the URL fragment (`/fa/book-meeting#manage=…`), not the booking reference, so it never reaches server logs or a Referer. It is a fragment, not `/fa/book-meeting/manage/…`, because new `/fa` paths must be added to `lib/fa/paths.ts`.
