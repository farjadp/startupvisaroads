// ============================================================================
// content/team.ts
// Bilingual team member data. One source of truth for the team page and the
// contact page's team section. Contact details are factual, provided by the
// founder (updated 2026-09-14). No invented credentials, no invented bios.
//
// Every channel set here is rendered publicly. The numbers below were given
// by the founder for publication; do not add a number here without that
// person's consent. Older personal (+98) mobiles were removed on purpose.
//
//   phone    — shown with a call link
//   sms      — the phone also takes text messages
//   whatsapp — wa.me link; `whatsappNumber` is shown when there is no `phone`
// ============================================================================

export type TeamMember = {
  id: string;
  name: string;
  nameFa: string;
  role: string;
  roleFa: string;
  location: string;
  locationFa: string;
  telegram?: string;
  telegramHandle?: string;
  phone?: string;
  sms?: boolean;
  whatsapp?: string;
  whatsappNumber?: string;
  /**
   * A real photograph of this person under public/, if one exists. Never a
   * stock, generated or borrowed face; without one the v2 home draws a
   * monogram. Real photographs (14 Dec 2026): Farjad (public/img/farjad.png),
   * and Hamid, Iman and Mohsen (public/img/team/*.webp, 400 px, from the
   * ashavid6 team folder; not the 1024 px images beside it). No other image
   * of Hadi, Meysam, Mohammad Ali or Raham may be used.
   */
  photo?: string;
  /** Public LinkedIn profile, shown on the booking page. Only a URL the person gave us. */
  linkedin?: string;
  /**
   * Who a reader meets in a booked session (booking page, «who attends»).
   * `sure`: present at every session inside these hours on their own wall clock
   * (from inclusive, to exclusive, 0–24; to < from wraps past midnight), absent
   * outside them. `maybe`: may join any session. Unset: never listed there.
   * Farjad, 24 Dec 2026: Farjad and Mohsen attend unless it is late in their
   * zone; the other mentors are less likely. The hours are a first guess.
   */
  meeting?: { kind: 'sure'; zone: string; from: number; to: number } | { kind: 'maybe' };
};

/** `+1 (437) 661-1674` -> `+14376611674`, for tel:/sms: links. */
export const toE164 = (n: string) => '+' + n.replace(/\D/g, '');

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'farjad',
    name: 'Farjad P.M.',
    nameFa: 'فرجاد',
    role: 'Startup Mentor & Founder of Ashavid',
    roleFa: 'منتور استارتاپ و بنیان‌گذار آشاوید',
    location: 'Newmarket, Canada',
    locationFa: 'نیومارکت، کانادا',
    telegram: 'https://t.me/farjadtalks',
    telegramHandle: '@farjadtalks',
    phone: '+1 (437) 661-1674',
    sms: true,
    photo: '/img/farjad.png',
    meeting: { kind: 'sure', zone: 'America/Toronto', from: 9, to: 22 },
  },
  {
    id: 'mohsen',
    name: 'Mohsen',
    nameFa: 'محسن',
    role: 'COO & Account Manager',
    roleFa: 'مدیر عملیات (COO) و اکانت منیجر',
    location: 'Finland',
    locationFa: 'فنلاند',
    telegram: 'https://t.me/mohsenkavian',
    telegramHandle: '@mohsenkavian',
    phone: '+358 41 7060295',
    whatsapp: 'https://wa.me/358417060295',
    whatsappNumber: '+358 41 7060295',
    photo: '/img/team/mohsen.webp',
    meeting: { kind: 'sure', zone: 'Europe/Helsinki', from: 8, to: 23 },
  },
  {
    id: 'meysam',
    name: 'Meysam',
    nameFa: 'میثم',
    role: 'Startup Mentor',
    roleFa: 'منتور استارتاپ',
    location: 'Denmark',
    locationFa: 'دانمارک',
    telegram: 'https://t.me/Mayneech',
    telegramHandle: '@Mayneech',
    phone: '+45 71 53 97 57',
    whatsapp: 'https://wa.me/4571539757',
    whatsappNumber: '+45 71 53 97 57',
    meeting: { kind: 'maybe' },
  },
  {
    id: 'hamid',
    name: 'Hamid',
    nameFa: 'حمید',
    role: 'Partnership Management & Startup Mentor',
    roleFa: 'مدیریت همکاری‌ها و منتور استارتاپ',
    location: 'Iran',
    locationFa: 'ایران',
    telegram: 'https://t.me/Hamidrezasm',
    telegramHandle: '@Hamidrezasm',
    whatsapp: 'https://wa.me/989214134435',
    whatsappNumber: '+98 921 413 4435',
    photo: '/img/team/hamid.webp',
    meeting: { kind: 'maybe' },
  },
  {
    id: 'iman',
    name: 'Iman',
    nameFa: 'ایمان',
    role: 'Product Manager',
    roleFa: 'پروداکت منیجر',
    location: '',
    locationFa: '',
    photo: '/img/team/iman.webp',
  },
  {
    id: 'mohammadali',
    name: 'Mohammad Ali',
    nameFa: 'محمدعلی',
    role: 'Startup Mentor',
    roleFa: 'منتور استارتاپ',
    location: '',
    locationFa: '',
    meeting: { kind: 'maybe' },
  },
  {
    id: 'hadi',
    name: 'Hadi',
    nameFa: 'هادی',
    role: 'Startup Mentor',
    roleFa: 'منتور استارتاپ',
    location: '',
    locationFa: '',
    meeting: { kind: 'maybe' },
  },
  // Added 14 Dec 2026 at Farjad's request. PENDING from Farjad: the spelling
  // of the name (Persian and Latin), a photo, and Raham's consent before any
  // contact detail (Telegram, phone, WhatsApp) is added here. Until then no
  // channel is set, so the contact pages (which list hasDirectLine members)
  // leave Raham out and the team pages show name and role only.
  {
    id: 'raham',
    name: 'Raham',
    nameFa: 'رهام',
    role: 'Startup Mentor — Spain route',
    roleFa: 'منتور استارتاپ · مسیر اسپانیا',
    location: '',
    locationFa: '',
  },
];

export const hasDirectLine = (m: TeamMember) => Boolean(m.telegram || m.whatsapp || m.phone);

const EN_NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];

/**
 * The size of the core team in English words ("eight"), from TEAM_MEMBERS, so
 * a page that states the count follows this list instead of a hard-coded
 * number. Farjad (17 Dec 2026): other specialists join case by case and are
 * not counted here.
 */
export function coreTeamSizeEn(members: TeamMember[] = TEAM_MEMBERS): string {
  return EN_NUMBER_WORDS[members.length] ?? String(members.length);
}
