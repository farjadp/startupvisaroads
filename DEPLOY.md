# Deploying to Google Cloud (Cloud Run)

This app is container-ready (`output: 'standalone'`, listens on `$PORT`/`8080`).
Below is an end-to-end Cloud Run setup with Cloud SQL (Postgres), Cloud Storage
(images), and Cloud Scheduler (AI auto-pilot cron).

Set these once:

```bash
export PROJECT_ID=your-project
# NOTE (6 Sep 2026): production actually runs in europe-west1, not us-central1.
# There is also a stale duplicate service in us-central1, 35 revisions behind
# and serving no traffic — do not deploy to it, and check which service the
# domain points at before believing a curl against a run.app URL.
export REGION=europe-west1
export SERVICE=startupvisaroads
export SITE_URL=https://yourdomain.com   # your real public domain
gcloud config set project $PROJECT_ID
```

---

## 1. Database — Cloud SQL (PostgreSQL)

```bash
gcloud sql instances create svr-db --database-version=POSTGRES_16 \
  --tier=db-f1-micro --region=$REGION
gcloud sql databases create startupvisaroads --instance=svr-db
gcloud sql users create svruser --instance=svr-db --password='STRONG_PASSWORD'
```

Connection name (looks like `PROJECT:REGION:svr-db`):

```bash
export INSTANCE_CONN=$(gcloud sql instances describe svr-db --format='value(connectionName)')
```

`DATABASE_URL` (Cloud Run connects to Cloud SQL over a Unix socket):

```
postgresql://svruser:STRONG_PASSWORD@localhost/startupvisaroads?host=/cloudsql/PROJECT:REGION:svr-db
```

Migrations run automatically on container start
(`prisma migrate deploy` in the Dockerfile `CMD`).

---

## 2. Image storage — Cloud Storage (S3-compatible)

Storing images as base64 in Postgres bloats the DB and hurts Core Web Vitals.
The app uploads to any S3-compatible bucket when `S3_*` env vars are set.

```bash
export BUCKET=svr-media-$PROJECT_ID
gcloud storage buckets create gs://$BUCKET --location=$REGION --uniform-bucket-level-access
# Make objects publicly readable (or front with Cloud CDN):
gcloud storage buckets add-iam-policy-binding gs://$BUCKET \
  --member=allUsers --role=roles/storage.objectViewer
```

Create an **HMAC interoperability key** (Console: Cloud Storage → Settings →
Interoperability → Create a key for a service account). You'll get an
Access Key + Secret. Then set:

```
S3_ENDPOINT=https://storage.googleapis.com
S3_BUCKET=svr-media-...
S3_REGION=us-central1          # must match the bucket location
S3_ACCESS_KEY_ID=<HMAC access key>
S3_SECRET_ACCESS_KEY=<HMAC secret>
S3_PUBLIC_BASE_URL=https://storage.googleapis.com/svr-media-...
```

---

## 3. Build & deploy

Create an Artifact Registry repo once, then build with your domain baked in for
statically-generated pages (uses `cloudbuild.yaml`):

```bash
gcloud artifacts repositories create svr --repository-format=docker --location=$REGION

gcloud builds submit --config cloudbuild.yaml \
  --substitutions=_SITE_URL=$SITE_URL,_REGION=$REGION,_REPO=svr,_SERVICE=$SERVICE
# (or locally) docker build --build-arg NEXT_PUBLIC_SITE_URL=$SITE_URL -t IMAGE . && docker push IMAGE
```

Deploy, wiring in Cloud SQL and all env vars:

```bash
gcloud run deploy $SERVICE \
  --image $REGION-docker.pkg.dev/$PROJECT_ID/svr/$SERVICE \
  --region $REGION --platform managed --allow-unauthenticated \
  --add-cloudsql-instances $INSTANCE_CONN \
  --set-env-vars "SITE_URL=$SITE_URL,NEXT_PUBLIC_SITE_URL=$SITE_URL" \
  --set-env-vars "DATABASE_URL=postgresql://svruser:STRONG_PASSWORD@localhost/startupvisaroads?host=/cloudsql/$INSTANCE_CONN" \
  --set-env-vars "JWT_SECRET=$(openssl rand -hex 32)" \
  --set-env-vars "ADMIN_USERNAME=admin,ADMIN_PASSWORD_HASH=<sha256-hex-of-your-password>" \
  --set-env-vars "CRON_SECRET=$(openssl rand -hex 24)" \
  --set-env-vars "OPENAI_API_KEY=...,FAL_KEY=..." \
  --set-env-vars "TELEGRAM_BOT_TOKEN=...,TELEGRAM_CHAT_ID=..." \
  --set-env-vars "S3_ENDPOINT=https://storage.googleapis.com,S3_BUCKET=$BUCKET,S3_REGION=$REGION,S3_PUBLIC_BASE_URL=https://storage.googleapis.com/$BUCKET" \
  --set-env-vars "S3_ACCESS_KEY_ID=...,S3_SECRET_ACCESS_KEY=..."
```

> Tip: for secrets prefer `--set-secrets` with Secret Manager instead of
> `--set-env-vars`.

Generate the admin password hash:

```bash
node -e "crypto.subtle.digest('SHA-256', new TextEncoder().encode('YOUR_PASSWORD')).then(d=>console.log(Buffer.from(d).toString('hex')))"
```

---

## 4. Custom domain

Map your domain (Cloud Run → Manage Custom Domains, or `gcloud beta run domain-mappings create`).
Make sure `SITE_URL` / `NEXT_PUBLIC_SITE_URL` match it exactly (no trailing slash),
otherwise canonical/sitemap/OG URLs will point at the wrong host.

---

## 5. Content autopilot — Cloud Scheduler

Two writers and a watchdog, all behind `Authorization: Bearer $CRON_SECRET`:

| Route | What it does |
|---|---|
| `/api/cron/autopilot?n=&locale=&publish=1` | Plans briefs from the site's own pages and the immigration calendar, writes, publishes. Always delivers `n`. |
| `/api/cron/autopilot-source?n=&locale=&publish=1` | Harvests IRCC / CIC News / Moving2Canada, reads each item into a fact sheet, writes an original, runs the originality gate. Refuses roughly half of what it reads, so it may deliver fewer than `n`. |
| `/api/cron/sources-watch?limit=10[&ingest=1]` | Asks every watch source what it has published since we last looked, ledgers the new item URLs and queues an ingest job for each fresh one. Installs the three default feeds and carries the old `SourceArticle` ledger across on its first call, so it needs no setup step. |
| `/api/cron/sources?limit=5` | Works through pending knowledge-source ingest jobs (fetch → chunk → embed → digest). The admin console calls it right after registering a source; the schedule is the safety net for anything deferred. The same tick releases held articles and sends the next small batch of queued marketing campaigns (`lib/campaign-queue/`), so campaigns stop if this job stops. |
| `/api/cron/reviews` | — nothing to schedule. Articles are flagged for review inside the watch and ingest ticks above, and the count is reported by the daily digest. The queue is at `/admin/sources`. |
| `/api/cron/autopilot-digest[?hours=26&dry=1]` | Reads the day's `AutopilotRun` rows, decides per locale whether the lane is healthy / degraded / silent / stuck, and sends one Telegram message. `dry=1` returns the message instead of sending it. Requires `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`. |
| `/api/cron/social-short[?dry=1]` | On a day nothing was published, posts one idea from the article that has gone longest without attention to the Telegram channel. Does nothing on a day an article published. Requires `TELEGRAM_CHANNEL_BOT_TOKEN` and `TELEGRAM_CHANNEL_ID`. |
| `/api/cron/social-insights[?n=2&dry=1]` | Two or three insight tweets a day, one idea per article, to both X accounts — @ashavidgroup in English inside the standard limit, @FarjadTalks in Persian long-form with the digital-assistant signature. Runs whether or not an article published. |

Add `&dry=1` to any of them for a run that spends nothing on images and saves nothing.
The query string **is** the schedule — there are no `AUTOPILOT_*_PER_DAY` env vars
to change; edit the job URI.

**Two traps.** (1) Call the `run.app` URL, never the Cloudflare-proxied domain:
a run takes minutes and Cloudflare cuts at 100 s (524). (2) The Cloud Run
request timeout must cover a run; raise it once:

```bash
gcloud run services update $SERVICE --region $REGION --timeout=900
```

Schedule (UTC). **Created 6 Sep 2026 in `europe-west1`** — before that date the
project had zero Cloud Scheduler jobs in every region, which is why the blog
only ever updated when someone triggered a run by hand, and why `/fa/blog`
was empty from the day it shipped: nothing had ever called the Persian lane.

Four writing jobs, not five. `svr-autopilot-source-fa` is deliberately **not
created yet**: the Persian lane starts at one planned article a day so its
output can be read before the volume goes up.


```bash
export RUN_URL=$(gcloud run services describe $SERVICE --region $REGION --format='value(status.url)')
export AUTH="Authorization=Bearer YOUR_CRON_SECRET"

# Stop here if RUN_URL came back empty — an expired gcloud token or the wrong
# region leaves it unset, and every job below then fails with "Bad value
# [/api/cron/...]: Must be a valid HTTP or HTTPS URL", which reads like a
# broken command rather than a missing variable.
[ -n "$RUN_URL" ] || { echo "RUN_URL is empty — run 'gcloud auth login' and check \$SERVICE/\$REGION"; return 2>/dev/null || exit 1; }

gcloud scheduler jobs create http svr-autopilot-en        --location $REGION --schedule "0 6 * * *"  --uri "$RUN_URL/api/cron/autopilot?n=1&locale=en&publish=1"        --http-method GET --headers "$AUTH" --attempt-deadline 900s
gcloud scheduler jobs create http svr-autopilot-fa        --location $REGION --schedule "0 7 * * *"  --uri "$RUN_URL/api/cron/autopilot?n=1&locale=fa&publish=1"        --http-method GET --headers "$AUTH" --attempt-deadline 900s
gcloud scheduler jobs create http svr-autopilot-source-1  --location $REGION --schedule "0 11 * * *" --uri "$RUN_URL/api/cron/autopilot-source?n=1&locale=en&publish=1" --http-method GET --headers "$AUTH" --attempt-deadline 900s
gcloud scheduler jobs create http svr-autopilot-source-2  --location $REGION --schedule "0 14 * * *" --uri "$RUN_URL/api/cron/autopilot-source?n=1&locale=en&publish=1" --http-method GET --headers "$AUTH" --attempt-deadline 900s
gcloud scheduler jobs create http svr-autopilot-source-fa --location $REGION --schedule "0 16 * * *" --uri "$RUN_URL/api/cron/autopilot-source?n=1&locale=fa&publish=1" --http-method GET --headers "$AUTH" --attempt-deadline 900s

# The digest. Runs after the last writing job, reads the day's AutopilotRun
# rows and sends one Telegram message per day. This is the job that makes a
# dead lane visible: without it the pipeline reports its own failures only
# into an HTTP response body that Cloud Scheduler throws away.
gcloud scheduler jobs create http svr-autopilot-digest    --location $REGION --schedule "0 18 * * *" --uri "$RUN_URL/api/cron/autopilot-digest"                          --http-method GET --headers "$AUTH" --attempt-deadline 120s

# Knowledge-source ingestion. Every 15 minutes; a tick with nothing pending
# returns in under a second.
gcloud scheduler jobs create http svr-sources-ingest      --location $REGION --schedule "*/15 * * * *" --uri "$RUN_URL/api/cron/sources?limit=5"                        --http-method GET --headers "$AUTH" --attempt-deadline 300s

# Watch sources: what the feeds published since the last look. Hourly is
# plenty — each source has its own `watchEvery` (12 h for the two news feeds,
# 24 h for the third) and this job only visits the ones that are due, so an
# hourly tick usually finds nothing to do and costs a few hundred
# milliseconds. It runs BEFORE the writing jobs so the day's items are
# already triaged by the time a writer looks for one.
gcloud scheduler jobs create http svr-sources-watch       --location $REGION --schedule "20 * * * *"  --uri "$RUN_URL/api/cron/sources-watch?limit=10"                  --http-method GET --headers "$AUTH" --attempt-deadline 300s

# Team-match retention: deletes investor team-match requests older than
# TEAM_MATCH_RETENTION_MONTHS (default 12) with their unlinked consent record.
gcloud scheduler jobs create http svr-team-match-purge    --location $REGION --schedule "30 3 * * *"  --uri "$RUN_URL/api/cron/team-match-purge"                         --http-method GET --headers "$AUTH" --attempt-deadline 120s

# Uploaded PDFs keep their original in a bucket (text is in the database either way):
#   gcloud storage buckets create gs://visaroads-knowledge --location=$REGION --uniform-bucket-level-access
#   gcloud storage buckets add-iam-policy-binding gs://visaroads-knowledge --member="serviceAccount:<cloud-run-service-account>" --role=roles/storage.objectAdmin
#   gcloud run services update $SERVICE --region $REGION --update-env-vars KNOWLEDGE_BUCKET=visaroads-knowledge

# The quiet-day channel post. Runs after the last writing job and before the
# digest, so a day that produced nothing still puts something in the channel.
gcloud scheduler jobs create http svr-social-short        --location $REGION --schedule "0 17 * * *" --uri "$RUN_URL/api/cron/social-short"                              --http-method GET --headers "$AUTH" --attempt-deadline 120s

# Insight tweets. Twice a day, spread apart, so the two accounts have a
# steady presence rather than a burst.
gcloud scheduler jobs create http svr-social-insights-1  --location $REGION --schedule "0 9 * * *"  --uri "$RUN_URL/api/cron/social-insights?n=1"                       --http-method GET --headers "$AUTH" --attempt-deadline 180s
gcloud scheduler jobs create http svr-social-insights-2  --location $REGION --schedule "0 15 * * *" --uri "$RUN_URL/api/cron/social-insights?n=1"                       --http-method GET --headers "$AUTH" --attempt-deadline 180s
```

One article per job rather than one job with `n=5`: each article is three
model passes plus three images (two to four minutes), the source writer runs
sequentially, and a job that overruns leaves nothing behind but a half-finished
ledger row. Five small jobs also spread the day's publishing out, which is
better for crawl freshness than one burst.

Retire the old keyword-queue job when these are live:

```bash
gcloud scheduler jobs delete svr-ai-writer --location $REGION
```

Every run leaves a row in `AutopilotRun`; the admin console at
`/en/admin/autopilot` shows the log, the reader's refusals, and a manual trigger.

---

## 6. Post-deploy SEO checklist

- `https://yourdomain.com/robots.txt` → lists your real `Sitemap:`/`Host:`
- `https://yourdomain.com/sitemap.xml` → URLs use your real domain
- View source on a blog post → `<link rel="canonical">`, `og:*`, and
  `application/ld+json` (BlogPosting + BreadcrumbList + FAQPage) present
- Submit the domain + sitemap in **Google Search Console** and **Bing Webmaster
  Tools** to kick off indexing.
```

## 7. Migrations and the connection ceiling

Migrations run from `docker-entrypoint.sh` at boot, and they no longer gate
the server. The old `CMD` was `prisma migrate deploy && node server.js`; on
20 Sep 2026 that `&&` failed a deploy outright. Cloud SQL is a `db-f1-micro`
with roughly 25 connection slots, the running revision held 22 of them, and
`migrate deploy` could not get one:

```
FATAL: remaining connection slots are reserved for non-replication superuser connections
ERROR: Revision 'startupvisaroads-00139-222' is not ready ... failed to start and listen on PORT=8080
```

The entrypoint now retries (the ceiling is usually transient while the old
revision drains), then starts the server either way and sends a Telegram
alert if the migrations did not land — a schema quietly behind the code is
exactly the kind of silence that costs days.

```
RUN_MIGRATIONS=0    skip migrations at boot entirely
MIGRATE_ATTEMPTS=5  tries before giving up (5s, 10s, 15s, 20s backoff)
```

That is a guard, not a cure. Two things still want doing:

**Keep the connection budget.** `db-f1-micro` allows 25 connections and reserves
3 for superusers, which leaves 22 for the app. `lib/prisma.ts` keeps one Prisma
client per server process and limits it to 2 connections with a 20-second queue
(`DB_CONNECTION_LIMIT`, `DB_POOL_TIMEOUT_SECONDS`; a limit written into
`DATABASE_URL` wins). Keep this true:

```
maxScale x DB_CONNECTION_LIMIT + connections for the deploy overlap and migrate <= 22
```

With a limit of 2, `maxScale=8` uses 16 and leaves 6. Do not raise either number
without moving the instance to a larger tier first.

**Run migrations as their own step.** Once they run before the deploy rather
than during it, set `RUN_MIGRATIONS=0` on the service and boot stops touching
the database at all. The build trigger is an inline console config, so this
needs a one-off job plus a build step:

```bash
gcloud run jobs create startupvisaroads-migrate \
  --image=europe-west1-docker.pkg.dev/visaroads-website/cloud-run-source-deploy/startupvisaroads/startupvisaroads:latest \
  --region=europe-west1 \
  --set-cloudsql-instances=visaroads-website:us-central1:startupvisaroads-db \
  --set-secrets=DATABASE_URL=DATABASE_URL:latest \
  --command=npx --args=prisma,migrate,deploy,--schema=prisma/schema.production.prisma
```

then `gcloud run jobs execute startupvisaroads-migrate --region=europe-west1 --wait`
as a step between Push and Deploy.

## 8. Search Console and GA4 on the admin home

`/en/admin` shows Search Console (clicks, impressions, CTR, position, top
pages and queries, `/en` vs `/fa`) and GA4 (users, sessions, landing pages,
channels, leads, AI-assistant referrals) for the last 28 complete days
against the 28 before. The code is `lib/site-analytics/`. It reads from the
server only, keeps results in memory for 6 hours per instance, and shows
"not connected" until the steps below are done.

Production needs **no key file**. The service runs as the default compute
service account, which can fetch its own tokens on Cloud Run, so the setup
is just granting that account read access to both properties. Confirm which
account it is (it was `195891511340-compute@developer.gserviceaccount.com`
on 26 Oct 2026):

```bash
gcloud run services describe startupvisaroads --region=europe-west1 --project=visaroads-website --format="value(spec.template.spec.serviceAccountName)"
```

**1. Turn on the GA4 Data API** (the Search Console API is already on):

```bash
gcloud services enable analyticsdata.googleapis.com searchconsole.googleapis.com --project=visaroads-website
```

**2. Search Console.** Open https://search.google.com/search-console, choose
the `visaroads.com` domain property, then Settings → Users and permissions →
Add user. Paste the service-account email and pick **Restricted** (read-only).
Only the owner (farjad@visaroads.com) can add users.

**3. GA4.** Open https://analytics.google.com, choose the property behind
`G-SZ34QLY2ZV`, then Admin → Property → Property access management → + →
Add users. Paste the same email, role **Viewer**, and untick "Notify new
users by email" (the address has no inbox). While you are in Admin, open
Property details and copy the **Property ID**: a number like `412345678`,
not the `G-` measurement ID.

**4. Set the two env vars** (replace the number with your property ID). This
creates a new revision from the running image; later deploys keep the vars.

```bash
gcloud run services update startupvisaroads --region=europe-west1 --project=visaroads-website --update-env-vars=SEARCH_CONSOLE_SITE=sc-domain:visaroads.com,GA4_PROPERTY_ID=412345678
```

**5. Check.** Reload `/en/admin`. If a section shows an amber "could not be
read" box, its message names the API's complaint and the email that needs
access. A grant can take a few minutes to apply, and the page waits 5 minutes
before retrying a failure.

Locally the sections stay "not connected" unless `GOOGLE_SERVICE_ACCOUNT_KEY`
holds a service-account JSON key (raw or base64) whose account has the same
grants. That is optional; production does not use it.
