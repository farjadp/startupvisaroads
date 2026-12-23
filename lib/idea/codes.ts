// ============================================================================
// lib/idea/codes.ts
// Discount codes for the idea assessment's paid packages (Farjad, 22 Dec
// 2026): made in /admin/discount-codes for a campaign or one person, typed in
// the booking form. Nothing is charged online: the code and the price after it
// are stored with the booking. Client-safe; the database is ./codes-store.ts.
// ============================================================================
/** Dollars. The page shows the same prices (content/fa/idea-assessment.ts; a test holds them together). */
export const PLAN_PRICE = { 'idea-simple': 0, 'idea-standard': 1000, 'idea-premium': 5000 } as const;
export const CODE_PLANS = ['idea-premium', 'idea-standard', 'any'] as const;
export type CodePlan = (typeof CODE_PLANS)[number];
export type CodeKind = 'percent' | 'amount';
export type CodeTerms = { plan: CodePlan; kind: CodeKind; value: number };
export type CodeRow = CodeTerms & { code: string; maxUses: number | null; usedBefore: number; expiresAt: Date | null; email: string | null; active: boolean };
export type CodeError = 'codeUnknown' | 'codeExpired' | 'codeUsed' | 'codePlan' | 'codeEmail' | 'codeRate';

export const CODE_RE = /^[A-Z0-9](?:[A-Z0-9-]{1,22})[A-Z0-9]$/;

/** «vr ۲۰» and «VR20» are one code: Latin digits, capitals, no spaces. */
export function normaliseCode(raw: string): string {
  return raw
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x6f0))
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660))
    .replace(/[\s\u200c\u200e\u200f\u2066-\u2069]/g, '')
    .replace(/[‐-―−]/g, '-')
    .toUpperCase();
}

const price = (plan: string) => PLAN_PRICE[plan as keyof typeof PLAN_PRICE] ?? 0;
/** The free package has nothing to discount. */
export const fitsPlan = (terms: CodeTerms, plan: string) => price(plan) > 0 && (terms.plan === 'any' || terms.plan === plan);

export function priceWith(terms: CodeTerms, plan: string): number {
  const full = price(plan);
  return Math.max(0, terms.kind === 'percent' ? Math.round((full * (100 - terms.value)) / 100) : full - terms.value);
}

const digits = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '٬').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
export const priceFa = (n: number) => (n === 0 ? 'رایگان' : `${digits(n)} دلار`);
export const fullPriceFa = (plan: string) => priceFa(price(plan));
export const discountFa = (t: CodeTerms) => (t.kind === 'percent' ? `${digits(t.value)}٪ تخفیف` : `${digits(t.value)} دلار تخفیف`);

/** One verdict for the form's check and for the booking itself. Without `email` a personal code passes: the email comes one step later. */
export function checkCode(row: CodeRow | null, ctx: { plan?: string; email?: string; now: Date; uses: number }): { ok: true; priceAfter: number } | { ok: false; error: CodeError } {
  if (!row) return { ok: false, error: 'codeUnknown' };
  if (!row.active || (row.expiresAt && row.expiresAt <= ctx.now)) return { ok: false, error: 'codeExpired' };
  if (row.maxUses !== null && ctx.uses + row.usedBefore >= row.maxUses) return { ok: false, error: 'codeUsed' };
  if (ctx.plan !== undefined && !fitsPlan(row, ctx.plan)) return { ok: false, error: 'codePlan' };
  if (ctx.email !== undefined && row.email && row.email !== ctx.email.trim().toLowerCase()) return { ok: false, error: 'codeEmail' };
  return { ok: true, priceAfter: ctx.plan === undefined ? 0 : priceWith(row, ctx.plan) };
}

export type CodeDraft = { code: string; plan: string; kind: string; value: string; maxUses: string; expires: string; email: string; note: string };

/** The admin form, checked: the row to store, or one Persian sentence. `endOfDay` turns a date into the last moment of that day in Toronto. */
export function parseDraft(d: CodeDraft, now: Date, endOfDay: (day: string) => Date | null): { ok: true; row: Omit<CodeRow, 'active' | 'usedBefore'> & { note: string | null } } | { ok: false; error: string } {
  const no = (error: string) => ({ ok: false as const, error });
  const int = (s: string) => (/^\d{1,5}$/.test(normaliseCode(s)) ? Number(normaliseCode(s)) : NaN);
  const code = normaliseCode(d.code);
  if (!CODE_RE.test(code)) return no('کد باید ۳ تا ۲۴ حرف یا رقم انگلیسی باشد. خط تیره هم می‌شود گذاشت.');
  if (!CODE_PLANS.includes(d.plan as CodePlan)) return no('پکیج را انتخاب کنید.');
  if (d.kind !== 'percent' && d.kind !== 'amount') return no('نوع تخفیف را انتخاب کنید.');
  const plan = d.plan as CodePlan;
  const value = int(d.value);
  const top = d.kind === 'percent' ? 100 : plan === 'any' ? PLAN_PRICE['idea-premium'] : PLAN_PRICE[plan];
  if (!(value >= 1 && value <= top)) return no(d.kind === 'percent' ? 'درصد باید بین ۱ تا ۱۰۰ باشد.' : `مبلغ باید بین ۱ تا ${digits(top)} دلار باشد.`);
  const maxUses = d.maxUses.trim() === '' ? null : int(d.maxUses);
  if (maxUses !== null && !(maxUses >= 1)) return no('تعداد استفاده باید ۱ یا بیشتر باشد. برای بی‌نهایت خالی بگذارید.');
  const expiresAt = d.expires ? endOfDay(d.expires) : null;
  if (d.expires && (!expiresAt || expiresAt <= now)) return no('تاریخ پایان باید امروز یا بعد از امروز باشد.');
  const email = d.email.trim().toLowerCase() || null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return no('ایمیل درست نیست.');
  return { ok: true, row: { code, plan, kind: d.kind, value, maxUses, expiresAt, email, note: d.note.trim().slice(0, 200) || null } };
}
