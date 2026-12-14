// ============================================================================
// lib/fa/check-verdict.ts
// The verdict of a Persian guide's requirements self-check (FaCheck in
// components/fa/FaRoute.tsx and its v2 paper, components/silk-road/guide/
// SrPaperCheck.tsx). One source, so both show the same words for the same
// answers. The reader answers «داریم» (true) or «هنوز نه» (false) per item.
// ============================================================================

const FA = '۰۱۲۳۴۵۶۷۸۹';
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => FA[Number(d)]);
/** «۱، ۲ و ۳» */
const faList = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join('، ')} و ${xs[xs.length - 1]}`);

export type CheckAnswers = Record<number, boolean>;
export type CheckVerdict = { state: 'partial' | 'ready' | 'close' | 'notYet'; title: string; body: string; answered: number; yes: number; gaps: number[] };

export function checkVerdict(answers: CheckAnswers, total: number): CheckVerdict {
  const answered = Object.keys(answers).length;
  const yes = Object.values(answers).filter(Boolean).length;
  const gaps = Array.from({ length: total }, (_, i) => i).filter((i) => answers[i] === false);
  if (answered < total) {
    return { state: 'partial', title: `${fa(answered)} از ${fa(total)} پاسخ داده شد`, body: 'هر «هنوز نه» بخشی از پرونده است که پیش از درخواست باید درست شود.', answered, yes, gaps };
  }
  if (yes === total) {
    return { state: 'ready', title: 'روی کاغذ آماده‌اید', body: 'همه‌ی شرط‌ها را دارید. قدم بعد این است که هر کدام را با مدرک نشان دهید؛ پرونده باید معلوم کند کار خود شماست.', answered, yes, gaps };
  }
  if (yes * 2 >= total) {
    return {
      state: 'close',
      title: 'نزدیک، با چند کمبود',
      body: `پیش از درخواست، شرط${gaps.length > 1 ? '‌های' : ''} ${faList(gaps.map((g) => fa(g + 1)))} را درست کنید. ردشدن در سابقه می‌ماند و درخواست بعدی را سخت‌تر می‌کند.`,
      answered,
      yes,
      gaps,
    };
  }
  return { state: 'notYet', title: 'هنوز آماده نیست', body: 'با این وضعیت، درخواست بیشتر وقت و هزینه می‌سوزاند. ارزیابی رایگان مسیر شاید مسیر مناسب‌تری نشان دهد.', answered, yes, gaps };
}
