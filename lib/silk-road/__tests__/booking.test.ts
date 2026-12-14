import { describe, it, expect } from 'vitest';
import { BOOKING_IFRAME_URL } from '@/content/fa/contact';
import { BOOKING_PAGE_URL, bookingPageUrl, clockIn, faClock, msToNextMinute } from '@/lib/silk-road/booking';

describe('booking helpers (spec 08)', () => {
  it('the new-tab URL is the same schedule without ?gv=true', () => {
    expect(BOOKING_IFRAME_URL).toContain('gv=true');
    expect(BOOKING_PAGE_URL).not.toContain('gv=');
    expect(BOOKING_PAGE_URL.split('?')[0]).toBe(BOOKING_IFRAME_URL.split('?')[0]);
    expect(bookingPageUrl('not a url')).toBe('not a url');
  });

  it('reads the wall clock per zone and marks 09–17 as working hours', () => {
    const at = new Date('2026-12-14T15:30:00Z');
    expect(clockIn('America/Toronto', at)).toEqual({ hour: 10, minute: 30, working: true });
    expect(clockIn('Asia/Tehran', at)).toEqual({ hour: 19, minute: 0, working: false });
    expect(clockIn('Europe/Helsinki', at)).toEqual({ hour: 17, minute: 30, working: false });
  });

  it('prints Persian digits and ticks on the minute', () => {
    expect(faClock({ hour: 9, minute: 5 })).toBe('۰۹:۰۵');
    expect(msToNextMinute(new Date('2026-12-14T15:30:45.500Z'))).toBe(14_500);
  });
});

import { contact } from '@/content/fa/contact';
import { assessmentLabels } from '@/content/fa/silk-road-labels';
import { contactChannelsV2 } from '@/lib/silk-road/booking';
import { questions } from '@/content/fa/which-path';

describe('/fa/contact channels with v2 on', () => {
  const out = contactChannelsV2(contact.channels, assessmentLabels.contactQuizFix);
  it('counts the quiz questions correctly and points the booking card at /book-meeting', () => {
    expect(questions).toHaveLength(7);
    const quiz = out.find((c) => c.cta.href === '/which-path')!;
    expect(quiz.body).toContain('هفت سؤال');
    expect(quiz.body).not.toContain('شش سؤال');
    expect(out.some((c) => c.cta.href === '#booking')).toBe(false);
    expect(out.filter((c) => c.cta.href === '/book-meeting')).toHaveLength(1);
  });
  it('leaves every other card and the source content untouched', () => {
    expect(out).toHaveLength(contact.channels.length);
    contact.channels.forEach((c, i) => {
      if (c.cta.href !== '/which-path' && c.cta.href !== '#booking') expect(out[i]).toEqual(c);
    });
    expect(contact.channels.some((c) => c.cta.href === '#booking')).toBe(true);
  });
});
