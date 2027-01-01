// ============================================================================
// scripts/i18n/slots.ts
// Translation without an API call (Farjad, 31 Dec 2026: "Agents here, no
// API"). The code never passes through the translator: only the prose slots
// of each manifest file do, as JSON; this script writes them back by code and
// runs the same fact lock as translate.ts.
//
//   npx tsx scripts/i18n/slots.ts extract [--only X]   # .i18n-out/slots/ru/<out>.slots.json
//   npx tsx scripts/i18n/slots.ts apply   [--only X]   # <out>.tr*.json → X.ru.ts(x), then fact lock
//   npx tsx scripts/i18n/slots.ts verify  [--only X]   # fact lock on every written X.ru file
//   npx tsx scripts/i18n/slots.ts status                # what is extracted / translated / written
//
// Slot file: [{ i, line, ctx, en }] — the translatable slots (code strings,
// paths, Persian and class lists are left out). A translation file
// <out>.tr.json (or several, <out>.tr.1.json …) is { "<i>": "Russian" }; a
// slot that should stay as it is may be left out or set to null.
// ============================================================================
import fs from 'node:fs';
import path from 'node:path';
import { slotNodesOf, renderSlot, checkCodeFile, checkJson, type Problem } from '@/lib/i18n/translate/factlock';
import { RU_WAVE1, outPath, prepared, lockedTermsFor, equivalentsFor, type ManifestEntry } from './manifest-ru';

const ROOT = process.cwd();
const LOCALE = 'ru';
const DIR = path.join(ROOT, '.i18n-out/slots', LOCALE);

const argv = process.argv.slice(2);
const cmd = argv[0];
const opt = (n: string) => {
  const i = argv.indexOf(`--${n}`);
  return i >= 0 ? argv[i + 1] : undefined;
};
const ONLY = opt('only');
const entries = RU_WAVE1.filter((e) => !ONLY || e.src.includes(ONLY));

type SlotRow = { i: number | string; line?: number; ctx: string; en: string };

const ARABIC = /[\u0600-\u06FF]/;
const URL_LIKE = /^(\/|#|https?:|mailto:|tel:|data:|\.\.?\/|@\/)/;
/** Class lists, keys, enum values: lower-case tokens with -, :, /, [ ] or a single bare word. */
const CODEY = /^[a-z0-9_.:\/\[\]%#!&>=()-]+(\s+[a-z0-9_.:\/\[\]%#!&>=()-]+)*$/;

const NOT_ACRONYMS: Set<string> = new Set(
  (JSON.parse(fs.readFileSync(path.join(ROOT, `content/i18n/glossary/${LOCALE}.json`), 'utf8')) as { notAcronyms?: string[] }).notAcronyms ?? [],
);

/** A bare word is prose when it is padded (a template piece: ' of ', ' articles'), punctuated ('mentorship.'), or an all-caps heading word. */
function proseWord(text: string, ctx: string): boolean {
  const t = text.trim();
  if (!/^[A-Za-z][a-z]*[.,:;!?]?$/.test(t) && !NOT_ACRONYMS.has(t.replace(/[.,:;!?]$/, ''))) return false;
  if (NOT_ACRONYMS.has(t.replace(/[.,:;!?]$/, ''))) return true;
  return text !== t || /[.,:;!?]$/.test(t) || ctx === 'jsx' || /^Template/.test(ctx);
}

function translatable(text: string, code: boolean, ctx = ''): boolean {
  const t = text.trim();
  if (!code && proseWord(text, ctx)) return true;
  if (code || !t) return false;
  if (!/[A-Za-z]/.test(t)) return false;
  if (ARABIC.test(t)) return false;
  if (URL_LIKE.test(t)) return false;
  if (CODEY.test(t) && (/[-:\/\[\]_]/.test(t) || !/\s/.test(t))) return false;
  if (/^[A-Z0-9_]+$/.test(t)) return false; // constants, acronyms alone
  if (/(^|\s)(-?(bg|text|border|px|py|pt|pb|mx|my|mt|mb|rounded|shadow|flex|grid|gap|w|h|max-w|min-h|font|tracking|leading|ring|outline|hover:\S+|md:\S+|lg:\S+|sm:\S+)-\S+)/.test(t) && !/[.!?]$/.test(t)) return false; // class lists
  if (t === 'use client' || t === 'use server') return false;
  if (/^[A-Z][a-z]+[A-Z]\w*$/.test(t) || /^[a-z]{2}-[A-Z]{2}$/.test(t)) return false; // ArrowLeft, en-CA
  if (/^x(Min|Mid|Max)Y(Min|Mid|Max)/.test(t)) return false;
  if (/^[\w-]+\.(tsx?|json|png|jpe?g|webp|svg|pdf)$/.test(t)) return false;
  return true;
}

const slotFile = (e: ManifestEntry) => path.join(DIR, `${outPath(e.src, LOCALE)}.slots.json`);
const trFiles = (e: ManifestEntry) => {
  const base = path.join(DIR, outPath(e.src, LOCALE));
  const dir = path.dirname(base);
  if (!fs.existsSync(dir)) return [];
  const stem = path.basename(base);
  return fs
    .readdirSync(dir)
    .filter((f) => f.startsWith(`${stem}.tr`) && f.endsWith('.json'))
    .map((f) => path.join(dir, f));
};

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

function jsonSlots(v: Json, p: string[] = [], out: SlotRow[] = []): SlotRow[] {
  if (typeof v === 'string') {
    if (translatable(v, false)) out.push({ i: p.join('.'), ctx: `key:${p[p.length - 1]}`, en: v });
  } else if (Array.isArray(v)) v.forEach((x, k) => jsonSlots(x, [...p, String(k)], out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) jsonSlots(x, [...p, k], out);
  return out;
}

function extract() {
  let words = 0;
  for (const e of entries) {
    const src = prepared(e);
    let rows: SlotRow[];
    if (e.src.endsWith('.json')) rows = jsonSlots(JSON.parse(src));
    else
      rows = slotNodesOf(src, e.src)
        .map((n, i) => ({ n, i }))
        .filter(({ n }) => translatable(n.text, n.code, n.context))
        .map(({ n, i }) => ({ i, line: n.line, ctx: n.context, en: n.text }));
    const w = rows.reduce((a, r) => a + r.en.split(/\s+/).length, 0);
    words += w;
    fs.mkdirSync(path.dirname(slotFile(e)), { recursive: true });
    fs.writeFileSync(slotFile(e), `${JSON.stringify(rows, null, 1)}\n`);
    console.log(`${String(rows.length).padStart(5)} slots ${String(w).padStart(6)} words  ${e.src}`);
  }
  console.log(`total ~${words} words`);
}

function loadTranslation(e: ManifestEntry): Map<string, string> {
  const m = new Map<string, string>();
  for (const f of trFiles(e)) {
    const obj = JSON.parse(fs.readFileSync(f, 'utf8')) as Record<string, string | null>;
    for (const [k, v] of Object.entries(obj)) if (typeof v === 'string') m.set(k, v);
  }
  return m;
}

function setPath(obj: Json, p: string[], value: string) {
  let cur = obj as Record<string, Json>;
  for (let k = 0; k < p.length - 1; k++) cur = cur[p[k]] as Record<string, Json>;
  cur[p[p.length - 1]] = value;
}

/** Builds the translated file from the source and the slot translations. */
export function build(e: ManifestEntry, tr: Map<string, string>): { out: string; problems: Problem[] } {
  const src = prepared(e);
  const problems: Problem[] = [];
  if (e.src.endsWith('.json')) {
    const obj = JSON.parse(src) as Json;
    const expected = new Map(jsonSlots(obj).map((r) => [String(r.i), r.en]));
    for (const [k, v] of tr) {
      if (!expected.has(k)) problems.push({ where: k, message: 'unknown slot' });
      else setPath(obj, k.split('.'), v);
    }
    return { out: `${JSON.stringify(obj, null, 2)}\n`, problems };
  }
  const nodes = slotNodesOf(src, e.src);
  let out = src;
  const edits: { start: number; end: number; text: string }[] = [];
  for (const [k, v] of tr) {
    const n = nodes[Number(k)];
    if (!n || !translatable(n.text, n.code, n.context)) {
      problems.push({ where: `slot ${k}`, message: 'not a translatable slot' });
      continue;
    }
    try {
      edits.push({ start: n.start, end: n.end, text: renderSlot(n, v, src) });
    } catch (err) {
      problems.push({ where: `slot ${k}`, message: (err as Error).message });
    }
  }
  for (const ed of edits.sort((a, b) => b.start - a.start)) out = out.slice(0, ed.start) + ed.text + out.slice(ed.end);
  // Hand fixes after translation, for code the slots do not reach (manifest `post`); each must match.
  for (const [from, to] of e.post ?? []) {
    if (!out.includes(from)) problems.push({ where: 'post', message: `post replacement not found: ${from.slice(0, 60)}` });
    else out = out.split(from).join(to);
  }
  return { out, problems };
}

/**
 * A code string changed on purpose by a manifest `post` entry (reviewed by
 * hand) is not a problem; every other change, and every number, URL and
 * name, is still checked.
 */
function byPost(e: ManifestEntry, p: Problem): boolean {
  const m = p.where.match(/slot \d+ \([^)]*\): "(.*)"$/);
  return !!m && (e.post ?? []).some(([from]) => from.includes(m[1]));
}

function check(e: ManifestEntry, src: string, out: string): Problem[] {
  return checkRaw(e, src, out).filter((p) => !byPost(e, p));
}

function checkRaw(e: ManifestEntry, src: string, out: string): Problem[] {
  if (e.src.endsWith('.json')) return checkJson(JSON.parse(src), JSON.parse(out), lockedTermsFor(), undefined, equivalentsFor()).problems;
  return checkCodeFile(src, out, e.src, lockedTermsFor(), undefined, equivalentsFor()).problems;
}

/** Slots still in English: translatable, not translated, not marked to keep. */
function untranslated(e: ManifestEntry, tr: Map<string, string>): SlotRow[] {
  if (!fs.existsSync(slotFile(e))) return [];
  const rows = JSON.parse(fs.readFileSync(slotFile(e), 'utf8')) as SlotRow[];
  const kept = new Set<string>();
  for (const f of trFiles(e)) {
    const obj = JSON.parse(fs.readFileSync(f, 'utf8')) as Record<string, string | null>;
    for (const [k, v] of Object.entries(obj)) if (v === null) kept.add(k);
  }
  return rows.filter((r) => !tr.has(String(r.i)) && !kept.has(String(r.i)));
}

function apply() {
  let bad = 0;
  for (const e of entries) {
    if (!trFiles(e).length) continue;
    const tr = loadTranslation(e);
    const { out, problems } = build(e, tr);
    const all = [...problems, ...check(e, prepared(e), out)];
    const missing = untranslated(e, tr);
    const target = path.join(ROOT, outPath(e.src, LOCALE));
    fs.writeFileSync(target, out);
    const report = path.join(DIR, `${outPath(e.src, LOCALE)}.problems.json`);
    if (all.length || missing.length) {
      bad++;
      fs.writeFileSync(report, JSON.stringify({ problems: all, missing: missing.map((m) => ({ i: m.i, en: m.en })) }, null, 1));
      console.log(`FAIL ${e.src}: ${all.length} fact-lock problem(s), ${missing.length} slot(s) not translated → ${path.relative(ROOT, report)}`);
    } else {
      if (fs.existsSync(report)) fs.unlinkSync(report);
      console.log(`OK   ${e.src} → ${outPath(e.src, LOCALE)} (${tr.size} slots)`);
    }
  }
  if (bad) process.exitCode = 1;
}

function verify() {
  let bad = 0;
  let n = 0;
  for (const e of entries) {
    const target = path.join(ROOT, outPath(e.src, LOCALE));
    if (!fs.existsSync(target)) {
      console.log(`MISSING ${outPath(e.src, LOCALE)}`);
      bad++;
      continue;
    }
    n++;
    const problems = check(e, prepared(e), fs.readFileSync(target, 'utf8'));
    if (problems.length) {
      bad++;
      console.log(`FAIL ${outPath(e.src, LOCALE)}`);
      for (const p of problems.slice(0, 20)) console.log(`   ${p.where}: ${p.message}`);
    } else console.log(`OK   ${outPath(e.src, LOCALE)}`);
  }
  console.log(`${n} files checked, ${bad} failing or missing`);
  if (bad) process.exitCode = 1;
}

function status() {
  for (const e of entries) {
    const rows = fs.existsSync(slotFile(e)) ? (JSON.parse(fs.readFileSync(slotFile(e), 'utf8')) as SlotRow[]).length : 0;
    const tr = loadTranslation(e).size;
    const written = fs.existsSync(path.join(ROOT, outPath(e.src, LOCALE)));
    console.log(`${String(tr).padStart(5)}/${String(rows).padEnd(5)} ${written ? 'written' : '       '}  ${e.src}`);
  }
}

/** Side-by-side for a reviewer: <out>.pairs.json = [{ i, line, ctx, en, ru }] (ru null = kept as source, missing = not yet translated). */
function pairs() {
  for (const e of entries) {
    if (!fs.existsSync(slotFile(e))) continue;
    const rows = JSON.parse(fs.readFileSync(slotFile(e), 'utf8')) as SlotRow[];
    const raw = new Map<string, string | null>();
    for (const f of trFiles(e)) for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(f, 'utf8')) as Record<string, string | null>)) raw.set(k, v);
    const out = rows.map((r) => ({ ...r, ru: raw.has(String(r.i)) ? raw.get(String(r.i)) : 'MISSING' }));
    const file = path.join(DIR, `${outPath(e.src, LOCALE)}.pairs.json`);
    fs.writeFileSync(file, `${JSON.stringify(out, null, 1)}\n`);
    console.log(`${path.relative(ROOT, file)}  (${out.length} slots, tr parts: ${trFiles(e).map((f) => path.basename(f)).join(', ')})`);
  }
}

if (cmd === 'pairs') pairs();
else if (cmd === 'extract') extract();
else if (cmd === 'apply') apply();
else if (cmd === 'verify') verify();
else if (cmd === 'status') status();
else {
  console.log('usage: slots.ts extract|apply|verify|status [--only X]');
  process.exitCode = 1;
}
