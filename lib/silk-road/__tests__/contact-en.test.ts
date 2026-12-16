import { describe, it, expect } from 'vitest';
import { contactErrorsEn, contactTopicEn, CONTACT_OBJECTIVES_EN } from '@/lib/silk-road/contact-en';

const ok = { name: 'Ada', email: 'ada@example.com', phone: '+1 555', brief: 'A plan' };

describe('English v2 contact form rules (lib/silk-road/contact-en.ts)', () => {
  it('passes a complete form', () => {
    expect(contactErrorsEn(ok)).toEqual({});
  });

  it('flags each required field the live form required', () => {
    expect(contactErrorsEn({ ...ok, name: '  ' })).toEqual({ name: true });
    expect(contactErrorsEn({ ...ok, email: 'ada@example' })).toEqual({ email: true });
    expect(contactErrorsEn({ ...ok, phone: '' })).toEqual({ phone: true });
    expect(contactErrorsEn({ ...ok, brief: ' \n' })).toEqual({ brief: true });
    expect(contactErrorsEn({ name: '', email: '', phone: '', brief: '' })).toEqual({ name: true, email: true, phone: true, brief: true });
  });

  it('keeps the live option values, and a topic only preselects a real one', () => {
    expect(CONTACT_OBJECTIVES_EN.map((o) => o.value)).toEqual(['ca', 'au', 'uk', 'eu', 'uae', 'other', 'b2b']);
    expect(contactTopicEn('B2B')).toBe('b2b');
    expect(contactTopicEn('ca')).toBe('ca');
    expect(contactTopicEn('<script>')).toBe('');
    expect(contactTopicEn(null)).toBe('');
  });
});
