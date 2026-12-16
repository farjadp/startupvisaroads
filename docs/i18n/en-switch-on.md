# Switching English (/en) to website v2 — checklist

Prepared 16 Dec 2026. English v2 is built for every /en page that exists in
production. Nothing changes for visitors until the switch below is flipped
and the build is deployed. Persian (/fa) is not affected by this switch.

## What the switch does

- `Dockerfile`: `ARG NEXT_PUBLIC_SITE_V2_LOCALES=` (empty = off). Setting it
  to `en` gives /en the v2 shell (header, gold band, footer) and every
  template listed in `EN_V2_TEMPLATES` (`lib/silk-road/site-v2.ts`).
- The value is baked into the build (server and client code). No Cloud Run
  env var is needed, and one set there is ignored, so prerendered and
  per-request pages can never disagree (unlike the Persian switch, which is
  also read at request time).
- URLs, titles, descriptions, canonicals, hreflang, sitemap, robots and
  JSON-LD stay as they are: checked route by route against the production
  baseline (`docs/i18n/en-baseline/`, 100 URLs).

## Owed by Farjad before the switch

1. Approve the English home copy (`content/silk-road/home-en.ts`).
2. Decide the live-copy issues the redesign keeps as they are:
   - /en/about: typo "VsiaRoads"; "40%" and "top 1%" have no source.
   - /en/mentorship: "12 specialists" while the team page lists 7.
   - /en/contact: "Accepting Q1 2026 Cohort".
3. Shared design items (also on Persian): phone scrim on the atlas card; the
   ticker ignores "Pause motion".
4. Say "push" in the session. Pushing main deploys production.

## Switch-on steps

1. Merge branch `myca/next-languages-7f53fc` into main (it carries the
   templates with the switch off: a no-op deploy). Wait until that build is
   serving, and check a few /en pages still look like v1.
2. One-line commit on main: `ARG NEXT_PUBLIC_SITE_V2_LOCALES=en`. Push.
3. Confirm the serving revision is that commit (see memory: concurrent
   deploy race; GitHub check runs when gcloud auth has expired).

## Checks after deploy (first hour)

- /en, /en/country/denmark, /en/startup-visa-canada, /en/blog, one article,
  /en/pricing, /en/contact: v2 header, page renders, no 404/500.
- A page rendered per request (an /en/blog article, /en/case-studies/…) is
  v2 as well.
- `curl -s https://visaroads.com/en/country/denmark | grep -c data-sr-bespoke`
  prints 1.
- Head unchanged: `node scripts/seo-parity-extract.mjs https://visaroads.com/en/country/denmark /tmp/dk.json --canonical-origin https://visaroads.com`
  and compare with `docs/i18n/en-baseline/en-country-denmark.json`.
- Forms: send one test through /en/contact and one booking request.
- Search Console: watch /en clicks and impressions daily for two weeks
  against the 90-day baseline (`gsc-pages-2025-08-15_2026-12-14.json`).

## Rollback

One-line commit `ARG NEXT_PUBLIC_SITE_V2_LOCALES=` (empty) and push; the next
build serves v1 English again. Persian stays on v2. A single template can be
taken out instead by removing it from `EN_V2_TEMPLATES`.
