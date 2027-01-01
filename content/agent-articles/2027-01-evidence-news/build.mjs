// Build the Evidence announcement: node build.mjs
//   writes ./out/<file>.json for scripts/post-agent-article.mjs, and fails if
//   the article contains a number that is not in FACTS.md (ALLOWED below), a
//   banned phrase, a picture that is not in public/, or an Arabic ي/ك.
//   Persian digits are normalised before the check.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { articles } from './articles.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'out');
const pub = join(here, '..', '..', '..', 'public');
mkdirSync(out, { recursive: true });

// Every figure FACTS.md carries, as digits with separators removed.
const ALLOWED = new Set([
  // date line (1 Jan 2027)
  '1', '2027',
  // family contracts and their instalments (EUR)
  '20000', '26000', '36000', '20', '26', '36',
  '10000', '13000', '18000', '4000', '5200', '7200', '5000', '6500', '9000', '1000', '1300', '1800',
  // team contracts (EUR)
  '40000', '50000', '65000',
  // percentages: refunds and instalment shares
  '10', '100', '50', '25', '5',
  // the idea-assessment page: free session length, paid packages (USD 1,000 and 5,000 are above)
  '30',
]);
const BANNED = [
  /نرخ موفقیت/, /ما تضمین/, /تضمین می‌کن/, /\bguarantee[sd]?\b(?! of)/i, /—/, /–/, /→/, /\[لینک/,
  /اسمش/, /[$€]\s?\d/, /applying from/i,
];
const FA = '۰۱۲۳۴۵۶۷۸۹';
const normalise = (t) => t.replace(/[۰-۹]/g, (d) => String(FA.indexOf(d))).replace(/[٬,]/g, '');

let bad = 0;
const slugs = new Set();
for (const art of articles) {
  const { file, ...payload } = art;
  if (slugs.has(payload.slug)) { console.error(`duplicate slug ${payload.slug}`); bad++; }
  slugs.add(payload.slug);

  const text = [payload.title, payload.excerpt, payload.keyTakeaway, payload.summaryEn, payload.content, ...(payload.faq ?? []).flatMap((f) => [f.q, f.a])]
    .join(' ')
    .replace(/<(a|img) [^>]+>/g, ' ') // link targets and picture paths/sizes are not claims
    .replace(/<[^>]+>/g, ' ');
  const nums = new Set((normalise(text).match(/\d+/g) ?? []));
  const stray = [...nums].filter((n) => !ALLOWED.has(n));
  if (stray.length) { console.error(`${file}: numbers not in FACTS.md: ${stray.join(', ')}`); bad++; }
  for (const re of BANNED) if (re.test(text)) { console.error(`${file}: banned pattern ${re}`); bad++; }
  if (/\d/.test(text.replace(payload.summaryEn ?? '', '').replace(/idea\.visaroads\.com/g, ''))) {
    console.error(`${file}: Latin digits in the Persian text`); bad++;
  }
  if (!/^[a-z0-9-]+$/.test(payload.slug)) { console.error(`${file}: bad slug`); bad++; }
  if (payload.excerpt.length > 600) { console.error(`${file}: excerpt too long`); bad++; }
  if (payload.title.length > 200) { console.error(`${file}: title too long`); bad++; }
  if (!payload.internalLinks?.length) { console.error(`${file}: no internal links`); bad++; }
  if (payload.locale === 'fa' && /[يك]/.test(text)) { console.error(`${file}: Arabic ي/ك in Persian text`); bad++; }

  // Every picture (body and cover) must be a file under public/, with alt text.
  const pics = [...payload.content.matchAll(/<img ([^>]+)>/g)].map((m) => m[1]);
  for (const attrs of pics) {
    const src = /src="([^"]+)"/.exec(attrs)?.[1] ?? '';
    if (!src.startsWith('/') || !existsSync(join(pub, src))) { console.error(`${file}: missing picture ${src}`); bad++; }
    if (!/alt="[^"]{8,}"/.test(attrs)) { console.error(`${file}: picture without alt ${src}`); bad++; }
  }
  if ((payload.content.match(/<figcaption>/g) ?? []).length !== pics.length) { console.error(`${file}: every picture needs a caption`); bad++; }
  if (payload.coverImage && !existsSync(join(pub, payload.coverImage))) { console.error(`${file}: missing cover ${payload.coverImage}`); bad++; }

  writeFileSync(join(out, `${file}.json`), `${JSON.stringify(payload, null, 2)}\n`);
  const words = payload.content.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  console.log(`${file}: ${words} words, ${pics.length} pictures + cover, ${payload.publishAt ? payload.publishAt.slice(0, 10) : 'publish on post'}`);
}
console.log(bad ? `\n${bad} problem(s)` : `\n${articles.length} article(s) written to ${out}`);
process.exit(bad ? 1 : 0);
