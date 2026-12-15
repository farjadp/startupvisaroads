// The Persian lane, 8–15 Dec 2026: nothing published, because the planner
// kept proposing subjects the writer then refused as repeats, after paying for
// a full draft each time. These are the real titles from those runs.
import { describe, it, expect } from 'vitest';
import { dropRepeats, refusedAsRepeat, repeatOf } from '../repeats';
import { titlesToAvoid } from '../inventory';
import { sameSubject } from '../text';

const PUBLISHED = [
  'اجازه کار همسر در ویزای استارتاپ دانمارک و فنلاند',
  'ساختار هزینه زندگی در ترکیه برای خانواده مهاجر',
  'تحصیل کارشناسی ارشد در هلند: راهنمای انتخاب رشته، پذیرش و هزینه‌ها',
];

// Held as DRAFTs on 10–13 Dec (no official citation survived) and planned again every morning.
const HELD = [
  'زندگی در تالین: امکانات، هزینه‌ها و انتخاب محله مناسب مهاجران',
  'راهنمای زندگی خانوادگی در تالین برای مهاجران ایرانی',
  'زندگی در تالین برای خانواده ایرانی؛ هزینه، مسکن و مدارس',
];

describe('refusedAsRepeat', () => {
  it('reads the repeat refusals out of a run row and ignores the figure refusals', () => {
    const skipped = JSON.stringify([
      { title: 'ترتیب مراحل پذیرش تحصیلی کانادا: از انتخاب مؤسسه تا مجوز تحصیل', reason: 'figures not in the evidence: 4000' },
      { title: 'شرایط و مجوز کار همسر همراه در مهاجرت کاری و تحصیلی فنلاند', reason: 'already published as "اجازه کار همسر در ویزای استارتاپ دانمارک و فنلاند"' },
      { title: 'Some body twin', reason: 'repeats "Another" (9% of its six-word runs)' },
    ]);
    expect(refusedAsRepeat(skipped)).toEqual(['شرایط و مجوز کار همسر همراه در مهاجرت کاری و تحصیلی فنلاند', 'Some body twin']);
  });

  it('survives an empty or broken row', () => {
    expect(refusedAsRepeat(null)).toEqual([]);
    expect(refusedAsRepeat('not json')).toEqual([]);
    expect(refusedAsRepeat('{"title":"x"}')).toEqual([]);
  });
});

describe('dropRepeats — the briefs of 11–15 Dec', () => {
  it('drops the spouse-work brief the writer refused five mornings running, before it is written', () => {
    // Planned working titles, as the planner logged them.
    const planned = [
      { workingTitle: 'کار همسر در دانمارک: شرایط، محدودیت‌ها و مسیرهای جستجوی شغل' },
      { workingTitle: 'اجازه و شرایط کار همسر بعد از مهاجرت کاری یا تحصیلی به فنلاند' },
    ];
    const { kept, dropped } = dropRepeats(planned, PUBLISHED);
    expect(kept).toEqual([]);
    expect(dropped.map((d) => d.of)).toEqual([PUBLISHED[0], PUBLISHED[0]]);
  });

  it('drops a subject held as a draft, which the prompt never showed the planner', () => {
    const { kept } = dropRepeats([{ workingTitle: 'زندگی در تالین: امکانات، هزینه‌ها و انتخاب محله برای خانواده مهاجر' }], [...PUBLISHED, ...HELD]);
    expect(kept).toEqual([]);
  });

  it('keeps a genuinely new question', () => {
    const fresh = [
      { workingTitle: 'ثبت‌نام فرزند در مدرسه‌ی دولتی هلسینکی: زمان‌بندی و مدارک' },
      { workingTitle: 'گواهینامه‌ی رانندگی ایرانی در کانادا: تعویض یا آزمون دوباره' },
    ];
    expect(dropRepeats(fresh, [...PUBLISHED, ...HELD]).kept).toEqual(fresh);
  });

  it('does not let one plan carry the same subject twice', () => {
    const planned = [
      { workingTitle: 'گواهینامه‌ی رانندگی ایرانی در کانادا: تعویض یا آزمون دوباره' },
      { workingTitle: 'تعویض گواهینامه‌ی رانندگی ایرانی در کانادا' },
    ];
    const { kept, dropped } = dropRepeats(planned, []);
    expect(kept).toHaveLength(1);
    expect(dropped[0].of).toBe(planned[0].workingTitle);
  });
});

describe('repeatOf', () => {
  it('treats an identical title as a repeat even when it has no subject words left', () => {
    expect(repeatOf('راهنمای کامل', ['راهنمای کامل'])).toBe('راهنمای کامل');
    expect(repeatOf('', ['x'])).toBeUndefined();
  });
});

describe('sameSubject reads the Persian semicolon as punctuation', () => {
  it('matches «فنلاند؛» with «فنلاند»', () => {
    // Before, «فنلاند؛» was its own word, so this planned title shared only two
    // subject words with the published one and slipped through to the writer.
    expect(sameSubject('کار همسر در فنلاند؛ حقوق و فرصت‌های شغلی همراه خانواده مهاجر', PUBLISHED[0])).toBe(true);
  });
});

describe('titlesToAvoid', () => {
  it('joins published, held and refused titles, preferring the full published list', () => {
    const avoid = titlesToAvoid({ recentTitles: ['a'], publishedTitles: ['a', 'old'], heldTitles: ['held'], refusedTitles: ['refused', 'a'] });
    expect(avoid).toEqual(['a', 'old', 'held', 'refused']);
  });

  it('falls back to the recent titles for an inventory built without the new fields', () => {
    expect(titlesToAvoid({ recentTitles: ['a'] })).toEqual(['a']);
  });
});
