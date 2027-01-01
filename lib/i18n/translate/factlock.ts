// ============================================================================
// lib/i18n/translate/factlock.ts
// The deterministic gate between a machine translation and the repo
// (docs/i18n/multilingual-plan.md §4.2 step 3). No model call: it fails a
// page on code, never on judgement.
//
// A translated file must be the source file with only its prose changed:
//   · TS/TSX: the same syntax tree, node for node, identifiers included.
//     Only string literals, template text and JSX text may differ.
//   · JSON: the same keys and shape; only string leaves may differ.
// Every text slot that changed must
//   · now be in the target script (Cyrillic for ru),
//   · not be code: className, href, src, ids, paths, URLs stay byte-equal,
//   · keep every number (both directions, via numberTokens), every URL and
//     e-mail, every acronym and currency code (IRCC, CAD, EB-1A) and every
//     locked term from the glossary (programme names, brand).
// ============================================================================
import ts from 'typescript';
import { numberTokens } from '@/lib/autopilot/text';

export type Slot = { text: string; context: string; code: boolean };
export type Problem = { where: string; message: string };

/** Attribute / property names whose string values are code, never prose. */
const CODE_KEYS = new Set([
  'className', 'class', 'href', 'src', 'srcSet', 'id', 'key', 'rel', 'target', 'type', 'as', 'role', 'path', 'slug',
  'icon', 'variant', 'tone', 'size', 'color', 'palette', 'image', 'locale', 'lang', 'dir', 'htmlFor', 'name_en',
  'template', 'area', 'kind', 'status', 'code', 'country', 'iso', 'currency', 'unit', 'anchor', 'width', 'height',
  'viewBox', 'd', 'fill', 'stroke', 'strokeWidth', 'xmlns', 'loading', 'sizes', 'priority', 'prefetch', 'method',
  'action', 'autoComplete', 'inputMode', 'pattern', 'mode', 'theme', 'layout', 'align', 'position', 'groupKey',
  'url', 'officialUrl', 'sourceUrl', 'source_url', 'canonical', 'hreflang', 'schemaType', '@type', '@context',
]);

const URL_LIKE = /^(\/|#|https?:|mailto:|tel:|data:|\.\.?\/)/;
const CYRILLIC = /[\u0400-\u04FF]/;

function contextOf(node: ts.Node): { context: string; code: boolean } {
  const parent = node.parent;
  if (!parent) return { context: '?', code: false };
  if (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent) || ts.isExternalModuleReference(parent)) return { context: 'import', code: true };
  if (ts.isCallExpression(parent) && parent.expression.kind === ts.SyntaxKind.ImportKeyword) return { context: 'import()', code: true };
  if (ts.isLiteralTypeNode(parent)) return { context: 'type', code: true };
  if (ts.isBinaryExpression(parent) || ts.isCaseClause(parent) || ts.isElementAccessExpression(parent)) return { context: 'compare', code: true };
  if (ts.isPropertyAssignment(parent) && parent.name === node) return { context: 'key', code: true };
  if (ts.isPropertyAssignment(parent)) {
    const name = parent.name.getText();
    const bare = name.replace(/^['"]|['"]$/g, '');
    return { context: `prop:${bare}`, code: CODE_KEYS.has(bare) };
  }
  if (ts.isJsxAttribute(parent)) {
    const name = parent.name.getText();
    return { context: `attr:${name}`, code: CODE_KEYS.has(name) || name.startsWith('data-') && name !== 'data-label' };
  }
  if (ts.isJsxExpression(parent) && parent.parent && ts.isJsxAttribute(parent.parent)) {
    const name = parent.parent.name.getText();
    return { context: `attr:${name}`, code: CODE_KEYS.has(name) };
  }
  if (ts.isCallExpression(parent)) {
    const callee = parent.expression.getText();
    // cn('a b'), clsx(...), require('x'), siteV2TemplateFor('en', 'home'), t('key')
    if (/^(cn|clsx|cx|require|siteV2TemplateFor|siteV2For|siteV2ShellFor|t|getTranslations|useTranslations|notFound|redirect|setRequestLocale|new URL|URL)$/.test(callee)) return { context: `call:${callee}`, code: true };
    return { context: `call:${callee}`, code: false };
  }
  return { context: ts.SyntaxKind[parent.kind], code: false };
}

/** The file as a token skeleton (kinds and identifiers) plus its text slots in order. */
export function skeletonOf(source: string, fileName = 'x.tsx'): { skeleton: string[]; slots: Slot[]; parseErrors: number } {
  const kind = fileName.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, kind);
  const skeleton: string[] = [];
  const slots: Slot[] = [];
  const visit = (node: ts.Node) => {
    switch (node.kind) {
      case ts.SyntaxKind.StringLiteral:
      case ts.SyntaxKind.NoSubstitutionTemplateLiteral:
      case ts.SyntaxKind.TemplateHead:
      case ts.SyntaxKind.TemplateMiddle:
      case ts.SyntaxKind.TemplateTail: {
        const text = (node as ts.LiteralLikeNode).text;
        const ctx = contextOf(ts.isTemplateLiteralToken(node) || node.kind === ts.SyntaxKind.TemplateHead ? node.parent : node);
        skeleton.push(`${ts.SyntaxKind[node.kind]}#`);
        slots.push({ text, ...ctx });
        return;
      }
      case ts.SyntaxKind.JsxText: {
        const text = (node as ts.JsxText).text.replace(/\s+/g, ' ').trim();
        if (!text) return; // whitespace between tags is layout, not text
        skeleton.push('JsxText#');
        slots.push({ text, context: 'jsx', code: false });
        return;
      }
      case ts.SyntaxKind.Identifier:
      case ts.SyntaxKind.PrivateIdentifier:
        skeleton.push(`id:${(node as ts.Identifier).text}`);
        return;
      case ts.SyntaxKind.NumericLiteral:
        skeleton.push(`num:${(node as ts.NumericLiteral).text}`);
        return;
      default:
        skeleton.push(ts.SyntaxKind[node.kind]);
    }
    node.forEachChild(visit);
  };
  visit(sf);
  const parseErrors = (sf as unknown as { parseDiagnostics?: unknown[] }).parseDiagnostics?.length ?? 0;
  return { skeleton, slots, parseErrors };
}

export type SlotNode = Slot & { kind: ts.SyntaxKind; start: number; end: number; quote?: string; line: number };

/**
 * The same text slots as skeletonOf, in the same order, with their source
 * positions, so a translation produced outside the repo (by a person or an
 * agent) can be written back into the file by code: only these ranges change.
 */
export function slotNodesOf(source: string, fileName = 'x.tsx'): SlotNode[] {
  const kind = fileName.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, kind);
  const out: SlotNode[] = [];
  const visit = (node: ts.Node) => {
    switch (node.kind) {
      case ts.SyntaxKind.StringLiteral:
      case ts.SyntaxKind.NoSubstitutionTemplateLiteral:
      case ts.SyntaxKind.TemplateHead:
      case ts.SyntaxKind.TemplateMiddle:
      case ts.SyntaxKind.TemplateTail: {
        const text = (node as ts.LiteralLikeNode).text;
        const ctx = contextOf(ts.isTemplateLiteralToken(node) || node.kind === ts.SyntaxKind.TemplateHead ? node.parent : node);
        const start = node.getStart(sf);
        out.push({ text, ...ctx, kind: node.kind, start, end: node.getEnd(), quote: source[start], line: sf.getLineAndCharacterOfPosition(start).line + 1 });
        return;
      }
      case ts.SyntaxKind.JsxText: {
        const text = (node as ts.JsxText).text.replace(/\s+/g, ' ').trim();
        if (!text) return;
        out.push({ text, context: 'jsx', code: false, kind: node.kind, start: node.pos, end: node.end, line: sf.getLineAndCharacterOfPosition(node.pos).line + 1 });
        return;
      }
      default:
    }
    node.forEachChild(visit);
  };
  visit(sf);
  return out;
}

/** Writes `text` back as the source form of a slot node (quotes, escapes, JSX whitespace kept). */
export function renderSlot(node: SlotNode, text: string, source: string): string {
  switch (node.kind) {
    case ts.SyntaxKind.StringLiteral: {
      const q = node.quote === '"' ? '"' : "'";
      const body = text.replace(/\\/g, '\\\\').replace(new RegExp(q, 'g'), `\\${q}`).replace(/\n/g, '\\n').replace(/\r/g, '\\r');
      return `${q}${body}${q}`;
    }
    case ts.SyntaxKind.NoSubstitutionTemplateLiteral:
    case ts.SyntaxKind.TemplateHead:
    case ts.SyntaxKind.TemplateMiddle:
    case ts.SyntaxKind.TemplateTail: {
      const body = text.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
      if (node.kind === ts.SyntaxKind.NoSubstitutionTemplateLiteral) return `\`${body}\``;
      if (node.kind === ts.SyntaxKind.TemplateHead) return `\`${body}\${`;
      if (node.kind === ts.SyntaxKind.TemplateMiddle) return `}${body}\${`;
      return `}${body}\``;
    }
    case ts.SyntaxKind.JsxText: {
      if (/[{}<>]/.test(text)) throw new Error(`JSX text may not contain { } < >: "${text.slice(0, 60)}"`);
      const raw = source.slice(node.start, node.end);
      const lead = raw.match(/^\s*/)?.[0] ?? '';
      const trail = raw.match(/\s*$/)?.[0] ?? '';
      return `${lead}${text}${trail}`;
    }
    default:
      throw new Error(`not a text slot: ${ts.SyntaxKind[node.kind]}`);
  }
}

/** Acronyms and codes that must survive translation verbatim: IRCC, CAD, EB-1A, O-1A, NIW, PNP. */
export function lockedTokens(text: string, lockedTerms: readonly string[] = []): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(/\b(?:[A-Z][A-Z0-9]{1,}(?:-[A-Z0-9]+)*|[A-Z]-\d[A-Z]?)\b/g)) out.add(m[0]);
  for (const m of text.matchAll(/https?:\/\/[^\s"'<>)]+|[\w.+-]+@[\w-]+\.[\w.]+/g)) out.add(m[0].replace(/[.,;:]+$/, ''));
  for (const term of lockedTerms) if (term && text.includes(term)) out.add(term);
  return [...out];
}

/**
 * Accepted target-language forms of a few common acronyms (glossary
 * `equivalents`, e.g. EU → ЕС, USA → США). Only these may replace the Latin
 * token; programme names, codes and currencies never have one.
 */
export type Equivalents = Readonly<Record<string, readonly string[]>>;

/** Checks one changed text slot. */
export function checkSlot(src: string, dst: string, where: string, lockedTerms: readonly string[] = [], targetScript: RegExp = CYRILLIC, equivalents: Equivalents = {}): Problem[] {
  const problems: Problem[] = [];
  if (!targetScript.test(dst)) problems.push({ where, message: 'changed text is not in the target script' });
  if (URL_LIKE.test(src.trim())) problems.push({ where, message: 'a path or URL was changed' });
  const a = numberTokens(src);
  const b = numberTokens(dst);
  const missing = [...a].filter((n) => !b.has(n));
  const invented = [...b].filter((n) => !a.has(n));
  if (missing.length) problems.push({ where, message: `numbers lost: ${missing.join(', ')}` });
  if (invented.length) problems.push({ where, message: `numbers added: ${invented.join(', ')}` });
  for (const tok of lockedTokens(src, lockedTerms)) {
    if (!dst.includes(tok) && !(equivalents[tok] ?? []).some((alt) => dst.includes(alt))) problems.push({ where, message: `locked term missing: ${tok}` });
  }
  return problems;
}

export type CheckResult = { ok: boolean; problems: Problem[]; changed: number; unchanged: number; slots: number };

/** Source TS/TSX file vs its translation. */
export function checkCodeFile(source: string, translated: string, fileName: string, lockedTerms: readonly string[] = [], targetScript: RegExp = CYRILLIC, equivalents: Equivalents = {}): CheckResult {
  const a = skeletonOf(source, fileName);
  const b = skeletonOf(translated, fileName);
  const problems: Problem[] = [];
  if (b.parseErrors > a.parseErrors) problems.push({ where: fileName, message: `translation does not parse (${b.parseErrors} errors)` });
  if (a.skeleton.length !== b.skeleton.length || a.skeleton.some((k, i) => k !== b.skeleton[i])) {
    const i = a.skeleton.findIndex((k, j) => k !== b.skeleton[j]);
    problems.push({ where: `${fileName} node ${i}`, message: `code changed: expected ${a.skeleton[i] ?? 'end'}, got ${b.skeleton[i] ?? 'end'}` });
    return { ok: false, problems, changed: 0, unchanged: 0, slots: a.slots.length };
  }
  let changed = 0;
  for (let i = 0; i < a.slots.length; i++) {
    const s = a.slots[i];
    const t = b.slots[i];
    if (s.text === t.text) continue;
    changed++;
    const where = `${fileName} slot ${i} (${s.context}): "${s.text.slice(0, 60)}"`;
    if (s.code) {
      problems.push({ where, message: 'code string was changed' });
      continue;
    }
    problems.push(...checkSlot(s.text, t.text, where, lockedTerms, targetScript, equivalents));
  }
  return { ok: problems.length === 0, problems, changed, unchanged: a.slots.length - changed, slots: a.slots.length };
}

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

/** A JSON value (UI catalogue, shell copy) vs its translation. */
export function checkJson(source: Json, translated: Json, lockedTerms: readonly string[] = [], targetScript: RegExp = CYRILLIC, equivalents: Equivalents = {}): CheckResult {
  const problems: Problem[] = [];
  let changed = 0;
  let slots = 0;
  const walk = (a: Json, b: Json, path: string[]) => {
    const where = path.join('.') || '(root)';
    if (typeof a === 'string') {
      slots++;
      if (typeof b !== 'string') return void problems.push({ where, message: 'not a string' });
      if (a === b) return;
      changed++;
      if (CODE_KEYS.has(path[path.length - 1] ?? '')) return void problems.push({ where, message: 'code value was changed' });
      problems.push(...checkSlot(a, b, where, lockedTerms, targetScript, equivalents));
      return;
    }
    if (Array.isArray(a)) {
      if (!Array.isArray(b) || a.length !== b.length) return void problems.push({ where, message: 'array shape changed' });
      a.forEach((v, i) => walk(v, b[i], [...path, String(i)]));
      return;
    }
    if (a && typeof a === 'object') {
      if (!b || typeof b !== 'object' || Array.isArray(b)) return void problems.push({ where, message: 'object shape changed' });
      const ka = Object.keys(a).sort().join('|');
      const kb = Object.keys(b).sort().join('|');
      if (ka !== kb) return void problems.push({ where, message: 'keys changed' });
      for (const k of Object.keys(a)) walk(a[k], (b as Record<string, Json>)[k], [...path, k]);
      return;
    }
    if (a !== b) problems.push({ where, message: 'non-text value changed' });
  };
  walk(source, translated, []);
  return { ok: problems.length === 0, problems, changed, unchanged: slots - changed, slots };
}
