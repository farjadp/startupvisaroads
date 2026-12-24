// ============================================================================
// content/fa/yad.ts
// The memorial page /fa/yad for those killed in Dey 1404 (Farjad, 24 Dec
// 2026). The reel is Farjad's own; the clips and portraits come from his
// folder of the mourning ceremonies. Names are written only where the footage
// itself names the person.
// ============================================================================

export type YadClip = { src: string; poster: string; caption: string };

export const yad = {
  meta: {
    path: '/yad',
    title: 'یادشان گرامی باد — جاویدنامان دی ۱۴۰۴',
    description: 'به یاد جاویدنامان دی ۱۴۰۴: ویدیو، تصویر و مراسم یادبودشان.',
  },
  title: 'یادشان گرامی باد',
  subtitle: 'جاویدنامان دی ۱۴۰۴',
  lead: 'در سالگرد جان‌باختگان دی ۱۴۰۴، در اندوه خانواده‌هایشان و همه‌ی مردم ایران شریکیم. نامشان و چهره‌شان را از یاد نمی‌بریم.',
  closed: 'از ۱۷ تا ۲۰ دی جلسه‌ای برگزار نمی‌کنیم و رزرو جلسه بسته است. پیام‌هایتان را می‌خوانیم و پس از این روزها پاسخ می‌دهیم.',
  reel: { src: '/media/yad/reel.mp4', poster: '/media/yad/reel.jpg', caption: 'فرزندان ایران و جانفدایان میهن' } satisfies YadClip,
  portraitsTitle: 'چهره‌هایشان',
  portraits: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9'].map((p) => `/media/yad/${p}.jpg`),
  clipsTitle: 'از مراسم یادبود',
  clips: [
    { src: '/media/yad/basiri.mp4', poster: '/media/yad/basiri.jpg', caption: 'مراسم چهلم جاویدنام حامد بصیری' },
    { src: '/media/yad/ajaghlou.mp4', poster: '/media/yad/ajaghlou.jpg', caption: 'بر مزار جاویدنام ایلیا اجاقلو' },
    { src: '/media/yad/doves.mp4', poster: '/media/yad/doves.jpg', caption: 'مراسم یادبود' },
  ] satisfies YadClip[],
  flagAlt: 'پرچم شیر و خورشید ایران',
};
