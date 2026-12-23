# Own booking on /fa/book-meeting → Google Calendar

Spec: `design/silk-road/specs/19-1-booking-flow.md` (phase 2, option B1).
Visitors answer three questions, pick a time on our calendar, give their
details and confirm. The server creates the event in Google Calendar through
an Apps Script web app. Google sends the invitation with the Meet link. Until
the steps below are done, the page shows «رزرو آنلاین موقتاً در دسترس نیست»
with Telegram (@startupvisamentor) and WhatsApp buttons. Google's appointment
frame is no longer offered on /fa (15 Dec 2026); /en is unchanged.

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
| Telegram: guest link + replies | `POST /api/telegram/booking-webhook` → `lib/booking/telegram-webhook.ts`, texts in `lib/booking/telegram.ts` |
| Telegram: reminders | `GET /api/cron/booking-reminders` (Bearer `CRON_SECRET`) → `lib/booking/reminders.ts` |
| Fallback panel | `components/silk-road/booking/SrBookingUnavailable.tsx` |

Mode (`bookingMode` in `lib/booking/config.ts`):

- **bridge**: production with `BOOKING_CALENDAR_URL` and `BOOKING_CALENDAR_SECRET` set.
- **mock**: development and tests. It uses an in-memory calendar, never calls Google, never posts to Telegram and never sends email.
- **off**: v2 switched off, production without the two values, `BOOKING_DISABLED=1`, or no `BOOKING_TOKEN_SECRET` of at least 16 characters (there is no fallback to other site secrets). The page shows the «temporarily unavailable» panel with Telegram and WhatsApp.

If the bridge fails at run time, the page offers to retry, and then the same panel. It never shows a dead end.

Double booking is prevented four ways:

1. Fresh free/busy is checked at confirm time.
2. The database refuses an overlapping live booking.
3. A unique `slotLock` column stops two server instances from taking the same slot.
4. The Apps Script re-checks free/busy under `LockService`.

Retries are safe because of the idempotency key (`requestId` → private extended property on the event).

A lost calendar answer (timeout after 30 s, network drop, 5xx) is never treated as a failure: the event may exist. The server asks once more with the same `requestId`; if the answer is still lost, the row stays PENDING (`calendar-timeout`), keeps its slot, and the visitor is told to watch for the invitation. Pressing confirm again, or the maintenance cron (`lookup` by `requestId`), settles it. The script waits at most 8 s for its lock.

## Telegram

The team notice comes from the bot behind `TELEGRAM_BOT_TOKEN` (shared with the site's other admin alerts; its webhook belongs to another service, so never call setWebhook on it). Guest messages, the webhook and reminders use `BOOKING_TELEGRAM_BOT_TOKEN` (@visaroads_bot) when set, else `TELEGRAM_BOT_TOKEN`. `TELEGRAM_BOT_USERNAME` must be the username of the bot guests talk to (`visaroads_bot`), and setWebhook must be called with that bot's token.

- **Team chat** (`TELEGRAM_CHAT_ID`), on confirm and on cancel: the times in Toronto and in the guest's zone, first name, route, stage, horizon, whether a note exists, the Meet link, and a link to the row at `/en/admin/bookings#<ref>`. No email, phone, WhatsApp, Telegram id or note.
- **Guest**, only after they open the bot themselves. The success screen, our confirmation email (when Resend is set) and the .ics show «یادآوری در تلگرام» → `https://t.me/<TELEGRAM_BOT_USERNAME>?start=<token>`. The token is `<booking id>-<22-character HMAC>` under `BOOKING_TOKEN_SECRET` with its own domain string, so it cannot be used as a manage token or the other way round. Nothing is stored for it. Without `TELEGRAM_BOT_USERNAME` the button is hidden.
- **Webhook**: `POST /api/telegram/booking-webhook` checks `X-Telegram-Bot-Api-Secret-Token` against `TELEGRAM_WEBHOOK_SECRET` (404 when the variable is unset, 401 on a mismatch). On `/start <token>` in a private chat it links the chat to the booking (`telegramChatId`; the first chat wins, and a second account gets a polite refusal) and replies in Persian with: the date and time in the guest's zone, the reference, the Meet link, what to prepare (by stage and route), the manage link and how to reach us. Any other private message gets a short polite answer. Groups and channels are ignored. Repeated `update_id`s are skipped. Limits: 6 messages a minute per chat and 300 a minute per instance.
- **Reminders**: 24 hours and 1 hour before the start, each sent once (`reminder24SentAt`, `reminder1SentAt`, claimed in the database before sending). Cancelled bookings are skipped. Inside the last hour only the 1-hour reminder is sent. A failure that may pass (network, 429, 5xx) is retried on the next run. A blocked bot is not retried.
- **Cancel**: a linked guest is told on Telegram too.
- **Meet link**: `Code.gs` now returns `meetUrl` (`event.hangoutLink`), and the site stores it in `Booking.meetUrl`. **Paste the updated `Code.gs` and deploy a new version of the web app** (Deploy → Manage deployments → Edit → New version; the URL stays the same). Until then, messages say the Meet link is in Google's invitation.
- Dev, tests and local runs never message anyone: guest messages go through the real API only when `NODE_ENV=production` and a token is set, and the team notice only in bridge mode.

Migration `20261215120000_booking_telegram` adds five nullable columns (`meetUrl`, `telegramChatId`, `telegramLinkedAt`, `reminder24SentAt`, `reminder1SentAt`). It runs at boot. For the local SQLite database, run `npx prisma db push`.

### Switch Telegram on (Farjad)

1. Cloud Run env: `TELEGRAM_BOT_USERNAME` (the bot's username, without `@`) and `TELEGRAM_WEBHOOK_SECRET` (a random string of 1–256 characters from `A-Z a-z 0-9 _ -`).
2. Register the webhook. This is self-contained; fill in the two values first:

   ```sh
   TELEGRAM_BOT_TOKEN='paste-the-bot-token'
   TELEGRAM_WEBHOOK_SECRET='paste-the-same-value-as-on-cloud-run'
   SITE='https://visaroads.com'
   curl -sS "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/setWebhook" \
     --data-urlencode "url=${SITE}/api/telegram/booking-webhook" \
     --data-urlencode "secret_token=${TELEGRAM_WEBHOOK_SECRET}" \
     --data-urlencode 'allowed_updates=["message"]' \
     --data-urlencode "drop_pending_updates=true"
   curl -sS "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getWebhookInfo"
   ```

   No code in this repo polls `getUpdates` for this bot. If any outside tool does, the webhook will stop it.
3. Reminders, every 10 minutes (self-contained; fill in `CRON_SECRET`):

   ```sh
   PROJECT=visaroads-website
   REGION=europe-west1
   SITE='https://visaroads.com'
   CRON_SECRET='paste-the-cron-secret'
   gcloud scheduler jobs create http booking-reminders \
     --project="$PROJECT" --location="$REGION" \
     --schedule="*/10 * * * *" --time-zone="America/Toronto" \
     --http-method=GET --uri="${SITE}/api/cron/booking-reminders" \
     --headers="Authorization=Bearer ${CRON_SECRET}" \
     --attempt-deadline=120s
   ```

## Abuse limits

| Limit | Default | Where |
|---|---|---|
| Per IP (IPv6: per /64), 24 h | `BOOKING_MAX_PER_IP_DAY=3` | database count, holds across instances |
| Site-wide new bookings, 24 h | `BOOKING_DAILY_CAP=10` | past it, the page shows a Telegram notice instead of the calendar |
| Upcoming bookings per email | 3 (`BOOKING_MAX_PER_EMAIL`, 1–20) | past it, cancel one with the manage link |
| Requests per IP, 10 min | 5 create / 60 slot reads | in memory, per instance |
| Name | letters (Persian/Latin), spaces, `.'-`, 2–80 | no digits, `@` or web-address shapes |

The visitor IP is the rightmost `X-Forwarded-For` address that is not a trusted proxy (`lib/client-ip.ts`: Cloudflare's published ranges built in, more in `TRUSTED_PROXY_CIDRS`). The first value is the client's own and is never used. Other site features still read the first value: `lib/rateLimit.ts` `getClientIp` (its callers), `app/[locale]/(public)/webinar/actions.ts`, `lib/openaiAds.ts`.

Options not built (owner decision): verify the email before booking (a code or link first); a CAPTCHA. Neither is on: they add a step and, for a CAPTCHA, a third-party service.

## Switch it on (Farjad)

1. **Apps Script.** Sign in to script.google.com as the account that owns the consultation calendar.
   - Create a new project named "VisaRoads booking" and paste `scripts/booking-calendar/Code.gs` into it.
   - Under Services (+), add **Google Calendar API** with the identifier `Calendar`.
   - Run `setup()` once and authorise it. The log confirms calendar access. It never prints the secret: copy `SECRET` from Project Settings → Script properties.
   - Optional: run `testCreateAndCancel()` after putting a second address of your own in it. It creates an event and cancels it straight away.
   - Optional: set the script property `BUSY_CALENDARS` to other calendar ids, separated by commas. Their busy times will block slots too.
   - Deploy as a web app: Deploy → New deployment → Web app, with Execute as **Me** and Who has access **Anyone**. Copy the `/exec` URL.
2. **Cloud Run env** (service `startupvisaroads`, project `visaroads-website`, europe-west1):
   - `BOOKING_CALENDAR_URL`: the `/exec` URL.
   - `BOOKING_CALENDAR_SECRET`: the `SECRET` script property.
   - `BOOKING_TOKEN_SECRET`: a new random string of at least 32 characters, used to sign the cancel links. Required: without it own booking stays off.
   - Optional: `BOOKING_MAX_PER_IP_DAY`, `BOOKING_DAILY_CAP`, `TRUSTED_PROXY_CIDRS` (see Abuse limits).
   - Optional: `BOOKING_FROM_EMAIL`, for our own email on top of Google's. It is only sent when Resend is configured.
3. **Availability.** These are DEFAULTS that you need to confirm. Set the variable to change one.

   | Variable | Default |
   |---|---|
   | `BOOKING_TZ` | `America/Toronto` |
   | `BOOKING_DAYS` | `mon,tue,wed,thu,fri` |
   | `BOOKING_HOURS` | `09:00-17:00` (last start 16:00) |
   | `BOOKING_SLOT_MIN` | `60` |
   | `BOOKING_STEP_MIN` | same as slot (never shorter than it) |
   | `BOOKING_BUFFER_MIN` | `15` around each busy time |
   | `BOOKING_NOTICE_HOURS` | `24` |
   | `BOOKING_MAX_DAYS` | `21` |
   | `BOOKING_RETENTION_MONTHS` | `12` after the meeting |
   | `BOOKING_HOLIDAYS` | none: extra closed dates (`2027-08-02,2027-08-03`) |
   | `BOOKING_HOLIDAYS_OPEN` | none: statutory dates to keep open |

   Closed without any setting: Ontario's statutory holidays (New Year's Day, Family Day, Good Friday, Victoria Day, Canada Day, Labour Day, Thanksgiving, Christmas, Boxing Day), and the next weekday when one falls on a weekend. Civic Holiday is not statutory and stays open unless added. The list is computed in `lib/booking/holidays.ts`, so it never runs out.

4. **Database.** The migration `20261214160000_booking` only adds a table. It runs by itself at boot (`docker-entrypoint.sh` → `prisma migrate deploy`), and nothing else is needed.
5. **Maintenance.** Add an hourly Cloud Scheduler job: `GET https://<cloud-run-url>/api/cron/booking-purge` with `Authorization: Bearer $CRON_SECRET`. Each run settles lost calendar answers (found → confirmed, none → slot freed), deletes expired rows together with their Google event (no emails; a row whose event cannot be deleted waits for the next run), and deletes failed attempts older than a day.
6. **Check.** Open `/fa/book-meeting` and book a slot with your own second address. Then check four things:
   - the event and the invitation arrived;
   - Telegram got the notice;
   - `/admin/bookings` shows the row;
   - the cancel link in the invitation cancels the event.

To turn it off again, set `BOOKING_DISABLED=1`. The Telegram/WhatsApp panel comes back at once and the data stays.

## Privacy

- Google receives the email and a first + last name (the guest), both needed for the invitation. The event title and description are fixed text with the reference and the manage link, never the answers, the note or the phone numbers. At the end of retention the event is deleted too.
- Resend, when configured, receives the name and email for our own confirmation email. The consent note names Google, Telegram and Resend.
- Logs and the `error` column hold short codes only, never a bridge, Prisma or Resend message.
- The Telegram team notice carries the reference, the times, the first name, the three answers, the Meet link and the admin link. It says only whether a note exists. It carries no email, phone, WhatsApp or Telegram id.
- A guest's own Telegram chat gets only their own booking (time, reference, Meet link, manage link) and our contacts. The chat id is kept with the row and deleted with it at the end of retention.
- Analytics events (`booking_step`, `booking_confirmed`, `booking_failed`, `booking_fallback`, `booking_cancelled`) carry only step numbers and outcomes.
- The cancel link uses a signed token in the URL fragment (`/fa/book-meeting#manage=…`), not the booking reference, so it never reaches server logs or a Referer. It is a fragment, not `/fa/book-meeting/manage/…`, because new `/fa` paths must be added to `lib/fa/paths.ts`.

## The idea-assessment session (`meetingType: 'idea'`)

Farjad, 22 Dec 2026: `/fa/idea-assessment/book` has its own booking, apart from `/book-meeting`.

| | |
|---|---|
| Rules | `ideaRules` in `lib/booking/config.ts`: every day 10:00–15:00 Toronto, 30 minutes, at most two a day. Notice, buffer, window and Ontario holidays follow the shared env rules. |
| Limits | One upcoming session per email. The two-a-day limit counts only `idea` bookings; consultations and Google events still block their own time. It is checked again after the row is written, so a race cannot make a third. |
| Questions | `ideaSchema` in `lib/booking/schema.ts`. Country, stage and package use the `route`, `stage` and `horizon` columns; name, team size, link and summary go in `note`. No migration. |
| Privacy | `note` is shown in `/admin/bookings` only. It is never sent to Google, Telegram or email. |
| Slots | `GET /api/booking/slots?kind=idea` |
| Copy | `content/fa/idea-booking.ts` (the shared flow with this session's words) |
| Free places | In booking order (Farjad): places taken = confirmed `idea` bookings minus the teams that never came, a number set in `/admin/bookings` (`Setting` key `idea_offer_absent`). A cancelled booking frees its place. `/fa/idea-assessment` hides the offer when all 13 are taken. Rows are purged after the retention period, so remove the offer from the page before the first ones expire. |
| Discount codes | Made in `/admin/discount-codes`; rules in `lib/idea/codes.ts`. Package, percent or dollars, number of uses, last day (Toronto) and one email are optional limits; terms are fixed once made. The booking stores `discountCode` and `priceAfter`; nothing is charged online. A cancelled booking gives its use back; a purged one stays counted (`usedBefore`). A booking its code makes free does not take one of the 13 free places. `?code=XYZ` on the booking page applies a code. Prices live in `PLAN_PRICE` and the page copy; a test holds them together. Migration `20261222190000_discount_codes`. |

No change is needed in `Code.gs` or in the environment.
