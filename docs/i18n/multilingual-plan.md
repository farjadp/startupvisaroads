# visaroads.com in more languages — plan

Status: **approved 15 Dec 2026; scope changed 31 Dec 2026 (section 8: Arabic, Russian, French; Chinese dropped, Step 0 done)**. Farjad's answers and the decisions he left to me are in section 7. Step 0 has started.
Written 15 Dec 2026, from branch `myca/next-languages-7f53fc` (base `8624530`).

Order (Farjad, 15 Dec): **English on v2 → Arabic (ar) → French (fr) → Chinese (zh)**, one language at a time. Turkish (tr) was left out of his order, so it is parked.
Each language goes through two gates before it deploys: design QA (`web-design-qa`) and SEO parity (`seo-parity-guard`). It deploys only when Farjad says so.

---

## 1. What exists today

| Area | Where | What it does now | What has to change |
|---|---|---|---|
| Locale list | `routing.ts` (`locales: ['en','fa']`, `alternateLinks: false`), `lib/seo.ts` (`LOCALES`), `i18n/request.ts` | Two locales. `en` is the default. | One locale registry (`lib/i18n/locales.ts`) that every other file reads |
| URLs | `app/[locale]/(public)/…`: 89 pages | Every page is under `/en/…` or `/fa/…`, with English slugs in both | Same pattern for `/zh`, `/tr`, `/fr`, `/ar` |
| What exists in Persian | `lib/fa/paths.ts` (`FA_PATHS`, `FA_PAIRED`, `faTwinOf`, `FA_NOINDEX`, v2-only paths) | The allowlist that answers "does this page exist in Persian?" Sitemap, hreflang, middleware and the autopilot link inventory all read it | Generalise it into one allowlist per locale. `/fa` keeps its current behaviour |
| Missing pages | `middleware.ts` → `lib/fa/redirects.ts` (`faRedirectTarget`) | A `/fa` path with no Persian page gets a 301 to `/en` | The same rule for every new locale, so no English text renders inside a Chinese page |
| hreflang / canonical | `lib/seo.ts`: `buildAlternates`, `selfLocalizedAlternates`, `localizedArchiveAlternates` | Every page is self-canonical. hreflang lists only real twins. `x-default` is `en` | List every locale where the page really exists |
| Sitemap | `app/sitemap.ts` | Static pages per locale, articles in their own locale, categories once they have enough articles (`MIN_INDEXABLE_CATEGORY_ARTICLES`), case studies paired by `groupKey` | Loop over the registry. Leave out pages that are not reviewed yet |
| JSON-LD / OG | `lib/seo.ts`: `ogLocale`, `schemaLanguage` (only `fa_IR` / `en_US`), `availableLanguage: ['English','Persian']` | Two locales only | Add tags for each new locale. Add a language to `availableLanguage` **only if we really support it** (see decision 7) |
| UI strings | `messages/en.json` (10.7 KB), `messages/fa.json` (14.3 KB), next-intl | Two catalogues | One catalogue per locale |
| Hard-coded locale checks | 262 places with `=== 'fa'` and 9 regexes with `(en|fa)` | Anything that is not `fa` gets the English/LTR branch | Fine for zh/tr/fr. **Wrong for Arabic**: Arabic needs the RTL branch. Before `ar` we replace these with `isRtl(locale)` / `scriptOf(locale)` |
| Website v2 switch | `lib/silk-road/site-v2.ts`: `siteV2For(locale) = locale === 'fa' && NEXT_PUBLIC_SITE_V2 === '1'` | v2 (Silk Road) is Persian only. `/en` still renders v1 | A per-locale switch, `NEXT_PUBLIC_SITE_V2_LOCALES=fa,en,…`, so each language can be switched on alone and rolled back alone |
| v2 fonts | `lib/silk-road/fonts.ts`: Vazirmatn (arabic + latin subsets, self-hosted in `public/fonts/silk-road`) and Fraunces (latin, 600/800) | Built for Persian | English needs a Latin body face. Turkish and French need the latin-ext glyphs (ğ ş ı İ, é è ç œ). Chinese needs a CJK stack. Arabic needs a glyph check |
| Articles | Prisma `Article` (`locale` en/fa, `slug` **unique across all locales**, no link between translations) | About 144 en and 91 fa published (prod). Blog hreflang is self-only (`selfLocalizedAlternates`) | Add `translationOf` (source article id) and `reviewStatus`, so hreflang pairs only true translations |
| Case studies | Prisma `CaseStudy` (`groupKey`, `locale`) | Already grouped en↔fa | Add more locales to the same `groupKey` |
| AI code | Autopilot: `lib/autopilot/pipeline.ts` runs on **OpenAI** (`AUTOPILOT_MODEL` default `gpt-4.1`). There is **no `@anthropic-ai/sdk`** in the repo. The only Claude client is `scripts/case-studies/lib/anthropic.ts` (raw `fetch`, structured output, prompt caching, Opus/Sonnet/Haiku 5.5) | There is no translation pipeline anywhere | Build the translator on the case-studies Claude client, plus Batch API support. Reuse the autopilot checks: `inventedNumbers`, `wordCountHtml` (`lib/autopilot/text.ts`), `quality.ts`, `official-sources.ts` |
| Mobile app | `mobile/src/i18n/messages/{en,fa,fr,zh,ar}.ts` (~850 lines each), `locales.ts` | The app already ships fr, zh and ar UI text, script tokens (`latin`/`arabic`/`han`) and RTL handling | Use these as the **terminology glossary** for the site, so app and site say the same thing |

---

## 2. Step 0: the shared foundation (before any new language)

No visible change. Tests prove that `/en` and `/fa` output is byte-for-byte the same.

1. `lib/i18n/locales.ts`: code, `hreflang` tag, `ogLocale`, `schemaLanguage`, `dir`, script, digits, font stack, `launched` / `indexable` flags.
2. `lib/i18n/paths.ts`: one allowlist per locale, built from `lib/fa/paths.ts` (which stays as the `fa` entry). It has three states per path: *absent* (301 to `/en`), *live-noindex* (built but not reviewed), *live-indexed*.
3. `buildAlternates`, the sitemap and the middleware read only from that registry. The `(en|fa)` regexes (admin guard, `normalizePath`) come from it.
4. A language switcher that lists only the locales where the current page exists.
5. A per-locale v2 switch.
6. `seo-parity-guard` baseline for `/en` and `/fa`, before and after. The result must be zero diff.

Shared files touched: `middleware.ts`, `lib/seo.ts`, `app/sitemap.ts`, `routing.ts`. **Coordinate with the `live-site-fixes` session before merging.** `lib/booking/*` stays with the main session; booking pages only read from it.

---

## 3. Order and scope per language

### 3.1 English on v2 (first, and the biggest)

- `/en` holds the English rankings the site has today (the Search Console baseline is 44 clicks per 90 days; the split between /en and /fa gets checked before we start). The rule is **zero SEO loss**: `seo-parity-guard` takes a baseline of every `/en` template first, then compares each rebuilt template.
- We move one template at a time, using the same 24 specs in `design/silk-road/specs/`. Each spec needs an LTR/Latin pass: mirroring, numerals, line length, a Latin text face next to Fraunces.
- `/en` has pages that `/fa` does not, which need a template mapping: `/usa/eb1`, `/usa/eb5`, `/pnp/ontario`, `/pnp/saskatchewan`, `/pnp/newfoundland`, `/country/*`, `/c10-work-permit`, `/startupworkpermit`, `/landing/*`, `/startup-visa-canada/*` (legacy). Some of these are candidates to retire or 301 instead of rebuild. That is a list for Farjad to approve, not something I decide.
- Booking: `/en/book-meeting` uses the main session's booking code. We restyle the page; the logic stays where it is.

### 3.2 New languages: which pages, in which wave

Every new language starts with **wave 1 only**. A page that is not translated does not exist in that language: it gets a 301 to `/en`, never an English page inside a Chinese shell.

| Wave | Pages | Notes |
|---|---|---|
| 1, core (launch) | Home, routes index (`/destinations`), `/pricing`, `/contact`, `/book-meeting`, `/about`, `/faq`, `/mentorship` or `/services`, `/privacy`, `/terms` | Legal pages: translated, with a line saying the English version governs (needs a legal check) |
| 1, guides | The 5–8 route guides that matter most **to that language's readers** (list below is a proposal; `market-intel` confirms it with search demand) | Only guides that were fact-checked recently (see the `route-guides-verified` / `pnp-guides-verified` / Belgium memories) |
| 2 | The remaining route guides, tools (`/tools`, Express Entry CRS, settlement funds) | Tools need number/currency formatting per locale |
| 3 | Articles and case studies (section 4) | Only after wave 1 has held up in Search Console for a few weeks |

Proposed wave-1 guides (to be confirmed with data, not final):

- **zh**: USA (O-1A, EB-2 NIW, E-2 is *not* open to PRC nationals, so check treaty eligibility before writing about it), UK Innovator Founder, Canada PNP entrepreneur streams, Netherlands, Spain, Estonia.
- **tr**: Netherlands (the Turkish-Dutch self-employment route must be checked against `ind.nl` before anything is said), UK Innovator Founder, Spain, Estonia, USA E-2 (Türkiye is a treaty country, to be verified), Canada PNP. **Not** `/turkey-tech-visa`: Turkish readers are not moving to Türkiye.
- **fr**: Belgium (we already have a verified guide), Canada PNP, Netherlands, Spain, Finland, Estonia. French register: decision 3.
- **ar**: UK Innovator Founder, Netherlands, Canada PNP, Spain, Estonia, Italy.

### 3.3 Pages that are never translated

- **Canada Start-up Visa** (`/canada-startup-visa/*`, `/startup-visa-canada/*`, `/startupworkpermit`): the program has been paused since 30 Jun 2026 (`lib/canada-suv.ts`). It stays in en/fa only, and is not translated.
- **Persian-only pages**: `/webinar` (meetup), the Telegram/Persian community flows, `/landing/pnp-landing/pnp-farsi`, and Persian-only articles about Iranian banking or documents.
- Admin, login, unsubscribe.

### 3.4 Script, direction, fonts

| Locale | Dir | Text face (proposal) | Note |
|---|---|---|---|
| en | LTR | Fraunces for headings, plus a Latin text face to choose (decision 5). Not Inter or Arial | Vazirmatn's Latin is made to sit next to Persian, not to carry a whole English page |
| zh | LTR | **System CJK stack**: `PingFang SC`, `Hiragino Sans GB`, `Microsoft YaHei`, `Noto Sans SC`. No web-font download, because a CJK font is several MB and would kill LCP | Line height ~1.8, no italics, no letter-spacing, full-width punctuation, `word-break` rules. Simplified script (decision 2) |
| tr | LTR | The same Latin faces, **with the latin-ext subset** | Check that ğ ş ı İ render in every weight. `toUpperCase` must use `tr` rules (i → İ) |
| fr | LTR | The same, with latin-ext | Non-breaking space before `: ; ? !`, « guillemets » |
| ru | LTR | Fraunces and Vazirmatn as shipped carry **no Cyrillic** (their subsets are latin / arabic): pick a self-hosted Cyrillic-capable face before wave 1 (not Inter or Arial) and test every weight | Neutral, respectful register (вы). « ёлочки » quotes, non-breaking space before em dash |
| ar | RTL | Reuse the Persian RTL layout. Font to test: Vazirmatn (it covers Arabic), or IBM Plex Sans Arabic / Noto Naskh Arabic | Arabic glyphs ي ك (not Persian ی ک), Western digits (as in the app's `proseDigits: 'latin'`), Arabic punctuation. **No Islamic, mosque or religious motifs anywhere**: imagery and patterns stay the Silk Road geometry already approved |

### 3.5 Slugs

Recommendation: **English slugs in every language** (`/zh/europe/finland`), as `/fa` already does.
Why: one allowlist and one hreflang map for all locales; links are not broken by a translated slug; native-script slugs (`/zh/欧洲/芬兰`) become percent-encoded, unreadable URLs when shared, and give a small ranking signal at most. Titles, H1s and descriptions carry the keywords in the language.
Articles: the slug is unique across the table, so a translation gets `<source-slug>-zh` or a native-language transliterated slug. Decision 4.

---

## 4. Translating articles

### 4.1 What to translate first

1. **Pillar guides** (wave 1/2 above): these are TS content files in `content/en/*.ts` (~400 KB in all), not database articles.
2. **The strongest articles**: chosen by Search Console clicks and impressions, AI-citation hits (`ai-visibility-tracker`), and relevance to that language's readers. Start with 20–30 per language, not all 144.
3. **Case studies**: only those that have a Persian/English twin and are relevant to that language's routes.
4. Source language: **English** for everything (the larger, fact-checked corpus). Persian-only articles are not a source.

### 4.2 The pipeline

`scripts/i18n/translate.ts`, built on `scripts/case-studies/lib/anthropic.ts`:

1. **Glossary pass**: terms are fixed per language (program names stay official, e.g. "Innovator Founder visa"; the brand stays "VisaRoads"). The source for those terms is the mobile app's fr/zh/ar catalogues.
2. **Translate**: Sonnet 5.5, structured output (title, excerpt, HTML body, keyTakeaway, FAQ), prompt-cached system prompt + glossary. It localises the meaning, not word by word. Currency stays in the original (CAD, EUR) with no conversion.
3. **Automatic checks** (code, no model): every number, date, fee and URL in the translation must appear in the source (`inventedNumbers` in both directions). Same set of links. HTML structure equal. Length within the expected ratio for that language.
4. **Model review**: a second call (Sonnet, or Opus for pillar guides) reads source + translation and lists errors of meaning, register and terminology.
5. **Fact gate**: any figure whose re-check date has passed (`fact-checker`, Notion Fact Checks DB) is re-verified against the official source **before** translation. Translating a stale figure into four languages is four times the damage.
6. **Native-quality review by a person**: until that happens, the page is `noindex`, left out of the sitemap, and has no hreflang pointing to it. After review: `reviewStatus = REVIEWED`, indexable, hreflang added.
7. **hreflang only between true equivalents**: a translation links to its source and its sibling translations through `translationOf`. A Persian article on the same topic written separately is **not** paired.

### 4.3 Token cost (estimate, ±50%)

Assumptions: an average English article ≈ 2,000 words ≈ 4,500 tokens with HTML, FAQ and takeaway. Output length ratio vs. English: fr ≈1.2, zh ≈1.1, tr ≈1.4, ar ≈1.5 (avg ≈1.3). Adaptive thinking included.

Per article, per language, three calls (translate + review + fixing about half of them):

| | Input tokens | Output tokens |
|---|---|---|
| Translate | ~7,500 | ~8,000 |
| Review | ~13,000 | ~3,000 |
| Fix (×0.5) | ~4,000 | ~3,000 |
| **Total** | **~24,500** | **~14,000** |

| Model | Per article | Batch API (−50%) | 30 articles (wave 3 start) | All 144 articles | Static pages + UI (per language) |
|---|---|---|---|---|---|
| `claude-sonnet-5-5` ($2 / $10) | ≈ $0.19 | ≈ $0.10 | ≈ $6 (batch $3) | ≈ $27 (batch $14) | ≈ $2–3 |
| `claude-opus-5-5` ($4 / $20) | ≈ $0.38 | ≈ $0.19 | ≈ $11 (batch $6) | ≈ $54 (batch $27) | ≈ $5 |

All four new languages, every article, Sonnet with Batch: **under $100 in tokens**.
Recommendation: Sonnet + Batch for articles; Opus (no batch) for the pillar guides and legal pages, where an error costs more.
**The real cost is human review**, not tokens: a native reviewer reading a 2,000-word article. That price depends on who Farjad finds (decision 6). I do not put a figure on it.

---

## 5. SEO risk

- **Google's scaled-content-abuse policy** targets pages made in bulk, by any method, mainly to rank and with little value to readers. Machine translation is not banned in itself; translation published without review, in bulk, is the pattern that gets hit (and it can drag down the whole domain, including `/en` and `/fa`).
- How we stay clear of it:
  1. Small waves (10–20 pages per language at launch), not 144 × 4 on one day.
  2. `noindex` until a person has reviewed it. A reviewed page is indexable; an unreviewed one does not exist for Google.
  3. Localised content, not word for word: each language's guides lead with the routes and the questions that matter to that audience (e.g. treaty eligibility for E-2 by nationality).
  4. No empty shells: a locale is not indexed until it has enough real pages. Category/archive pages keep the existing `MIN_INDEXABLE_CATEGORY_ARTICLES` rule.
  5. Each page is self-canonical. Never a canonical from `/zh/x` to `/en/x` (that would tell Google the Chinese page is a duplicate).
  6. hreflang must be reciprocal and only between real equivalents. `x-default` = English.
  7. Missing page = 301 to `/en`, never English text inside another language's layout.
  8. JSON-LD `inLanguage` per page; `availableLanguage` in Organization only for languages where we really answer.
  9. Watch Search Console per locale folder (`/zh/` etc.) for 2–4 weeks after each wave before the next one.
- Risks specific to the v2 move of `/en`: titles, H1s, internal links, FAQ JSON-LD and body text must not be lost. `seo-parity-guard` blocks anything that changes those without a reason.

---

## 6. Step-by-step delivery

| Step | Done when | Gate |
|---|---|---|
| 0 Foundation | Registry, generalised paths/hreflang/sitemap/middleware, per-locale v2 switch; `/en` and `/fa` output unchanged | tsc + vitest + parity zero-diff |
| 1 English v2 | Every `/en` template on v2, one PR per template group | `web-design-qa` + `seo-parity-guard` per group |
| 2 RTL generalisation, then ar | `=== 'fa'` → `isRtl()`, Arabic font check, wave 1 | design QA + SEO parity + automated translation gate (7.2) |
| 3 fr | Wave 1 live, latin-ext glyphs | same |
| 4 zh | Wave 1 live, CJK typography | same |
| (tr) | Parked | — |
| 6 Translation pipeline + waves 2–3 | `scripts/i18n/translate.ts`, `translationOf` / `reviewStatus` migration | Postgres + SQLite schemas both; `npm ci` with npm 10 if the lockfile changes |

Each step is pushed only when Farjad says so (pushing `main` deploys production).

---

## 7. Decisions (15 Dec 2026)

### 7.1 Farjad's answers

| # | Question | Answer |
|---|---|---|
| 1 | Order | English → Arabic → French → Chinese. Turkish parked |
| 2 | Chinese script | Simplified only (`zh-Hans`) |
| 3 | French | Neutral international French (`fr`) |
| 5 | Fonts | Not now. I use defaults and he is not asked again until it matters |
| 6 | Native reviewers | None yet, but he wants to be seen in those countries |
| 7 | Consultation language | **All sessions are in English.** Every new-language booking/contact page says so plainly. Advisers who may join country sessions are not mentioned until they actually do |
| 10 | Wave-1 guide list | No time to review. I pick it from data |

### 7.2 Decisions Farjad left to me

- **Slugs (4)**: English slugs in every language, as `/fa` has. Rule: no live URL changes and no slug ever changes after launch.
- **Model (8)**: `claude-sonnet-5-5` with the Batch API for articles; `claude-opus-5-5` (no batch) for the core pages, the route guides and the legal pages, plus the review pass on those.
- **English pages with no v2 template (9)**: **no indexed URL is removed or redirected.** A page with Search Console clicks or impressions in the last 16 months keeps its URL and its content: it gets a v2 template, or keeps rendering in v1 inside the v2 shell. A 301 is allowed only for a page with zero impressions **and** a true equivalent, and every one is listed in the PR. `/startup-visa-canada/*` returns 200, is indexable and is in the sitemap (baseline, 15 Dec), so it is kept like any other indexed page; it is `/en/canada-startup-visa/*` that 404s. Nothing changes without that evidence.
- **Search Console, 16 months (15 Aug 2025 – 14 Dec 2026, `sc-domain:visaroads.com`)**: 159 `/en` URLs had impressions (104 of them blog articles). The most-seen `/en` pages are `/en/pnp/alberta` (1,720 impressions), `/en/c10-work-permit` (691), `/en/country/denmark` (448), `/en/startup-visa-canada` (359) and `/en` (330). These are the pages the v2 move must not touch in title, H1, body or URL.
  Pages with no template: `/en/c10-work-permit` 5 clicks / 691 impressions, `/en/country/uae` 0 / 72, `/en/usa/eb1` 0 / 7, `/en/country/canada` 0 / 4, `/en/pnp/ontario` 0 / 3, `/en/pnp/saskatchewan` 0 / 2, `/en/data-reports` 0 / 1; `/en/usa/eb5`, `/en/pnp/newfoundland`, `/en/data-reports/rcip-employers` and `/en/landing/*` had none. None has a true equivalent page, so **all keep their URL**. The old domain `startupvisaroads.com` is unverified in Search Console, so its history before the 301 is not visible.
- **English pages with no v2 template** (baseline): `/usa/eb1`, `/usa/eb5`, `/pnp/ontario`, `/pnp/saskatchewan`, `/pnp/newfoundland`, `/c10-work-permit`, `/country/canada`, `/country/uae`, `/data-reports`, `/data-reports/rcip-employers`. All indexed, so all are kept. Most fit template 02 or 03; they get the v2 shell with their own content, and their URLs and structured data stay.
- **Fonts (5, defaults)**: English v2 headings in Fraunces (already loaded, latin-ext added for fr) and body in the existing Vazirmatn Latin until Farjad wants to choose. Arabic is tested on Vazirmatn first (already self-hosted); a second face only if it fails the glyph check. Chinese uses the system CJK stack.
- **Wave-1 guides (10)**: picked by `market-intel` and `seo-strategist` from Search Console and demand data, limited to guides verified in the last 90 days. The list goes into the PR; Farjad is not asked.
- **Reviewing with no native reviewer (6)**, the trade-off between "be seen" and "don't hurt the site":
  - **Indexed** without a person: only wave 1 (the ~10 core pages + 5–8 route guides per language), and only after the **automated gate**: Opus translation, a separate Opus review of meaning and terminology, a back-translation spot check, a code check that every number, date, fee and link matches the English source, and a fact gate on stale figures. That is about 15–20 pages per language: small, high-value, and clearly not bulk content.
  - **`noindex` until a person reviews**: articles and case studies. They can still be published for readers who switch language, and they come out of `noindex` once a native reviewer exists (e.g. the country advisers) or when Search Console shows the language's wave 1 is healthy after 4–6 weeks. Then they go in small batches.
  - **The stop rule**: if Search Console shows a manual action, a drop in `/en` or `/fa`, or "crawled, not indexed" on most of a locale's pages, that locale goes back to `noindex` at once.

---

## 8. 31 Dec 2026: the hold is lifted; Arabic, Russian, French

Farjad lifted the 17 Dec hold ("به نظرم الان به تثبیت رسیدیم"). His languages: Arabic, Russian, French. **Chinese is dropped for now**: mainland readers search Baidu, Bing, Doubao, DeepSeek and Xiaohongshu, where our Google and ChatGPT visibility does not reach. Turkish and Hindi stay out. zh is removed from the registry; it is re-added if that changes.

### 8.1 Step 0 is built (branch `myca/i18n-foundation-ru-ar-fr`)

- `lib/i18n/locales.ts`: `ru` added (script `cyrillic`), `zh` removed, `PLANNED_LOCALES = ['ar','ru','fr']` (registered, not served), `scriptOf()`, `SITE_LOCALE_PATTERN` for path regexes.
- `lib/i18n/paths.ts`: one allowlist per locale with three states (absent / noindex / indexed). Persian reads `lib/fa/paths.ts` unchanged. `NEW_LOCALE_PAGES` is empty for ar, ru, fr. `localeRedirectTarget()` replaces `faRedirectTarget()` in the middleware: /fa behaves exactly as before; a launched new locale 301s an absent page to its English original; an unlaunched one is untouched. `NEVER_TRANSLATED_PREFIXES` (Canada SUV, webinar, admin, unsubscribe…) is enforced by a test.
- `buildAlternates` adds a new locale only where its page is `indexed` and the locale is served; `normalizePath` and the admin regexes are built from the served locales.
- `siteV2TemplateFor` reads a per-locale template set (`V2_TEMPLATES_BY_LOCALE`, empty for ar, ru, fr); the shell still needs the locale in `NEXT_PUBLIC_SITE_V2_LOCALES`. One switch per language, one rollback per language.
- Root layout: `dir` and the Arabic-script font come from the registry, so Arabic gets RTL without a Persian check.
- **Not converted on purpose**: the ~260 `locale === 'fa'` checks in pages. Most choose Persian *copy*, not direction; turning them into `isRtl()` would put Persian text on Arabic pages. Each wave-1 page gets its own locale branch when it is translated.
- No public URL changes: `/ar`, `/ru`, `/fr` still 301 to `/en/ar` … and 404, as before.

**Gates (31 Dec 2026)**: tsc clean; vitest 233 files / 2,609 tests pass. Parity: origin/main (`bd282e4`) and the branch built with production flags (`NEXT_PUBLIC_SITE_V2=1`, `NEXT_PUBLIC_SITE_V2_LOCALES=en`) and served side by side; 170 URLs fetched (every sitemap URL, missing-page and redirect probes, /ar /ru /fr /zh, admin, robots, llms.txt). `scripts/seo-parity-extract.mjs` output (status, redirect chain, canonical, robots, lang/dir, title, description, hreflang, headings, body text, links, JSON-LD, sitemap membership) is identical on all 168 HTML routes; `sitemap.xml` is byte-identical; response headers are identical except the build time in `llms.txt`'s Last-Modified.

### 8.2 Demand (31 Dec 2026)

Search Console could not be read (the ADC token has expired; Farjad must run the `gcloud auth application-default login --scopes=…` command in memory `search-console-access`). The evidence is Google autocomplete per language and country, plus competitor searches (`market-intel`): it shows that queries exist, not how many.

| Lang | Evidence | Verdict |
|---|---|---|
| ru | Strongest: country-branched founder queries (стартап виза испания / нидерланды / сша; провинциальная программа for almost every province; o-1 виза; внж … для россиян / казахстанцев / белорусов) | **Go first** |
| fr | Medium-strong: Canada entrepreneur/Québec from Morocco, Algeria, France; carte professionnelle Belgique; Spain from Morocco; visa E2 | **Go second** |
| ar | Weak for our product: founder queries return nothing (تأشيرة رواد الأعمال only echoes itself); demand is general migration and *inbound* Gulf golden visas; Maghreb founders search in French | **Farjad's call** (data says later) |

Wave-1 guides (only English guides that exist; fact-check age noted, anything older than 90 days is re-checked by `fact-checker` before translation):

- **ru**: Spain (`/europe/spain`, sources pinned 8 Nov), USA O-1A / EB-1A / NIW (`/usa/o-1a-eb-1a-niw`, edited 24 Dec; E-2 left out: Russia is not a treaty country), Alberta PNP (21 Dec), Manitoba PNP (15 Dec), BC PNP (5 Nov), Netherlands (verified 8 Sep: re-check first). Wave 2: Estonia, Finland, UAE.
- **fr**: Alberta, Manitoba, BC PNP; Belgium (`/europe/belgium`: Flemish permit only, Wallonia unverified, and readers ask for Wallonia); Spain; USA E-2 (24 Dec; France and Morocco are treaty countries, Algeria and Tunisia to be checked). No French Tech Visa guide exists; writing one is new work, not translation.
- **ar** (if Farjad says go): Alberta and Manitoba PNP, USA E-2 (Egypt and Jordan treaty status to check), UK Innovator Founder (13 Oct), Netherlands (re-check), plus the UAE page only as an explainer.

Competitors: ru — passportivity.com/ru, mirsatori.com/ru, iworld.com/ru, roundfunded.com/ru, secrets.tbank.ru (agencies, thin official citations, undated figures; none pairs Canada PNP with EU startup visas). fr — immigration.ca/fr, justforcanada.com/fr, immigcanada.com, pvtistes.net, roundfunded.com/fr (Canada pages contradict each other on investment figures). ar — immigrantinvest.com/ar, henryclub.ae/ar, corpenza.com/ar; Arabic startup-visa articles date from 2015–2018.

### 8.3 Review rule (supersedes 7.2 "indexed without a person")

A translated page ships `noindex`, out of the sitemap, with no hreflang to it, until it is reviewed: either a native speaker Farjad pays for a few hours (wave 1 only), or Farjad's explicit acceptance of model-only review **for that language**, recorded here. Never index a whole language on the day it appears.

| Lang | Review | Recorded |
|---|---|---|
| ru | **Model-only accepted** (fact lock + model review pass). Pages that pass both go live indexable: in the sitemap, hreflang to their real en/fa twins, state `indexed` in `lib/i18n/paths.ts`. Replaces the noindex-until-reviewed default for ru only. | Farjad, 31 Dec 2026: «شروع کن. همه ایندکس بشن» |
| fr | not decided | — |
| ar | not decided | — |

### 8.4 Wave-1 estimate (no run yet; needs an approved cap)

Per language: ~10 core pages + 6 guides ≈ 25–30k English words ≈ 40k source tokens. Opus 5.5 ($4 / $20 per M) for translate + review + fixing about half: ≈ 200k input and 90k output tokens ≈ **$3 per language**, ×2 for retries and cached-prompt writes ≈ **$6**. Three languages ≈ **$10–20**. Proposed cap: **$25** for all three wave 1s. Glossary: built from `mobile/src/i18n/messages/{ar,fr}.ts`; Russian has no app catalogue yet, so the app catalogue (≈4,600 words, ≈ $1) comes first and becomes the ru glossary.

### 8.5 Russian wave 1 (31 Dec 2026, branch `myca/ru-wave1`)

Farjad's go, 31 Dec 2026: «شروع کن. همه ایندکس بشن». Cap $25 for all paid runs. Arabic later; Chinese and Hindi dropped; French after Russian.

**App dropped.** Farjad (31 Dec): «چیکار به اپلیکیشن داری؟؟؟». No Russian app catalogue, no mobile change. The ru glossary (`content/i18n/glossary/ru.json`) is built from the site's own English text, with the app's ar/fr/zh catalogues read for meaning only.

**Built (no paid run yet):**
- `scripts/i18n/translate.ts` on `@anthropic-ai/sdk`, model `claude-opus-5-5`: one cached system prompt (style + glossary), live or Batch mode (`--batch submit|collect`), one repair call per failing file, a review pass that returns exact quote → fix pairs and applies only those, spend priced from real usage into `content/i18n/ledger/ru.json`; a call whose worst case would cross the cap is not sent. `--estimate` is offline and free.
- `lib/i18n/translate/factlock.ts`: the translated file must have the same syntax tree as the source (only string literals and JSX text may differ); code strings (className, href, src, ids, paths) must not change; every number must survive both ways; acronyms, currency codes, URLs, e-mails and the glossary's locked names must survive. Unit-tested.
- `scripts/i18n/manifest-ru.ts`: 50 source files (shell 6, core 23, guides 10, destinations data 11). Each becomes a `.ru.ts(x)` copy beside its source, so /en and /fa never change.
- Fonts: Manrope (body) and Playfair Display (Cyrillic in the numeral stack), self-hosted, OFL, in `public/fonts/silk-road/`; `app/silk-road-cyrillic.css` scoped to `[lang=ru]`, not imported until launch.
- Language switcher (Farjad, 31 Dec: header and footer, «بدون پرچم خوبه», no flags): `components/silk-road/SrLanguageSwitcher.tsx`. Only languages where the page exists, each in its own script (فارسی · English · Русский). Russian appears only once ru is served and the page is listed for it.

**Guides in wave 1:** Spain; USA O-1A / EB-1A / NIW (no E-2); Alberta, Manitoba, BC PNP. **Netherlands held:** the fact-check of 31 Dec 2026 found two wrong rules (where the funds may sit; the main applicant may work as an employee with a TWV), stale figures from 1 Jan 2027 (means of support, the €423 fee, facilitator may file) and a clash with /pricing (the page calls "€20,000+" an agency lie while /pricing lists our NL fee at €20k per family). It is translated only after Farjad approves the English corrections. Canada Start-up Visa pages are never translated.

**Estimate** (offline, `--estimate`): about $17 live or **about $9.4 with Batch** for all 50 files, translate + review + 15% repairs. By group (Batch): shell $0.7, core $2.7, guides $2.6, destinations data $3.4. Inside the $25 cap.

**Blocker:** no Anthropic credentials on this Mac (no `ANTHROPIC_API_KEY`; an `ant` profile exists but holds no sign-in). Farjad runs `ant auth login` (install: `curl -fsSL https://platform.claude.com/install/ant.sh | sh`) or sets `ANTHROPIC_API_KEY` in his shell; the key never goes in a file.

**Still to do after the run:** ru pages (each page's ru branch importing the `.ru` copies), `messages/ru.json`, ru in `SITE_LOCALES` and routing, `NEW_LOCALE_PAGES.ru` set to `indexed` for pages that pass, `V2_TEMPLATES_BY_LOCALE.ru`, ru in `NEXT_PUBLIC_SITE_V2_LOCALES`, the Cyrillic stylesheet imported, then seo-parity-guard and web-design-qa on the ru pages.

**Gates on this branch so far:** seo-parity-guard PASS (no loss on /en or /fa; footer gains a language nav, header/drawer links gain `dir`). web-design-qa BLOCK at 768 (footer row crowded) fixed in `a3c26b1e`; header at 1024 with three languages fixed in `e49f353f`. Tests 2,627 pass, tsc clean, lockfile verified with npm 10.

**Cost so far:** $0.

### 8.6 Russian wave 1 done without the API (31 Dec 2026, PR #174)

Farjad, 31 Dec 2026: "Agents here, no API". The blocker in 8.5 is gone: no key, no paid run. **Spend: $0.** The API script stays for later languages.

**How it was translated.** Agents in this session wrote the Russian slot by slot (`.i18n-out/slots/ru/*.tr*.json`, not committed); `scripts/i18n/slots.ts apply` writes each `.ru` copy by code, so only string literals and JSX text change. A second agent read every file as reviewer; its list was applied. `npx tsx scripts/i18n/translate.ts --locale ru --verify-only` runs the fact lock with no key: **37 files, 0 failing.** Manifest fields: `renames` (import paths), `replace` (source edits before slotting; never add string literals there, it shifts slots), `post` (edits on the output for strings the slots do not reach; the lock still checks them). Four manifest entries were dropped: two files hold class strings only, `SrDestinationsPageEn` was replaced by a hand-written `SrDestinationsPageRu`, and `PriceCard` belongs to the held /pricing.

**Live on merge (indexed, model-only review per 8.3):** `/ru`, `/ru/destinations`, `/ru/contact`, `/ru/book-meeting`, `/ru/about`, `/ru/faq`, `/ru/mentorship`, `/ru/services`, `/ru/privacy`, `/ru/terms`, `/ru/europe/spain`, `/ru/usa/o-1a-eb-1a-niw`, `/ru/pnp/alberta`, `/ru/pnp/manitoba`, `/ru/pnp/bc` (15). Each is self-canonical, `lang=ru`, in the sitemap with hreflang to its real en/fa twins and x-default. Everything else under `/ru` (and `/ru/admin`) 301s to its `/en` page. Cyrillic faces load on `/ru` only (`public/fonts/silk-road/cyrillic.v1.css`). Production needs `NEXT_PUBLIC_SITE_V2_LOCALES=en,ru` (set in the Dockerfile ARG).

**Held:**
- `/ru/pricing`: the admin-edited pricing document has English and Persian fields only. Options: add `ru` fields to the admin editor, or keep /ru linking to /en/pricing.
- Netherlands: as in 8.5, waits for Farjad's word on the English corrections.

**Gates:** tsc clean; vitest 236 files / 2,630 tests pass. seo-parity-guard (localhost, origin/main vs branch, 40 en/fa pages): **no loss**; additions only (ru hreflang on twin pages, ru in WebSite JSON-LD `inLanguage`, the language links). web-design-qa on the 15 pages at 375/768/1280/1536: first verdict BLOCK (system-font fallback for Cyrillic in the banner, faq, privacy and terms; those three pages missing the v2 frame; privacy headline overflow; leftover English labels); all fixed in `a64aa01c` and re-checked on a fresh build.

**For the lawyer:** privacy and terms (ru) say the English version governs; the Persian pages say the more protective version applies. One rule for all languages is needed.

**Owner review (copy carried over from English, not changed):** contact says a 45-minute session, booking says 60; booking rules contain a line on legal action and the parent-company line. Consultations are in English, said on /ru/contact and /ru/book-meeting.
