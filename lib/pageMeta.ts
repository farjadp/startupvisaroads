// ============================================================================
// Central SEO copy for the static marketing pages.
// Each page calls metaFor('/path', locale) from its generateMetadata.
// Titles are brandless — buildMetadata appends "| VisaRoads".
// ============================================================================

import { servicesLabels } from '@/content/fa/silk-road-labels';
import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo';
import { SUV_STATE } from '@/lib/canada-suv';

/** The pause date, written out, so no page metadata hardcodes it. */
// ISO dates parse as UTC midnight; format in UTC or a North American server prints the day before.
const SUV_PAUSED_ON_LABEL = new Date(SUV_STATE.pausedOn).toLocaleDateString('en-CA', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

interface Entry {
  en: { title: string; description: string };
  fa: { title: string; description: string };
  noindex?: boolean;
}

export const EN_INDEXABLE_PATHS = [
  '',
  '/about',
  '/services',
  '/mentorship',
  '/partners',
  '/pricing',
  '/app',
  '/contact',
  '/team',
  '/blog',
  '/startup-visa-canada',
  '/high-impact-startup-pilot',
  '/c10-work-permit',
  '/uk/innovator-founder',
  '/pnp',
  '/pnp/ontario',
  '/pnp/bc',
  '/pnp/alberta',
  '/pnp/alberta/foreign-graduate-entrepreneur',
  '/pnp/saskatchewan',
  '/pnp/manitoba',
  '/pnp/new-brunswick',
  '/pnp/newfoundland',
  '/pnp/nova-scotia',
  '/pnp/pei',
  '/usa/eb1',
  '/usa/eb2-niw',
  '/usa/eb5',
  '/usa/o-1a',
  '/usa/e-2',
  '/usa/why-petitions-fail',
  '/usa/o-1a-eb-1a-niw',
  '/usa/assessment',
  '/usa/founder-readiness',
  '/europe/netherlands',
  '/europe/estonia',
  '/europe/spain',
  '/europe/bulgaria',
  '/europe/belgium',
  '/start-up-chile',
  '/startup-visa-canada/requirements',
  '/startup-visa-canada/cost',
  '/startup-visa-canada/designated-organizations',
  '/which-path',
  '/faq',
  '/country',
  '/destinations',
  '/country/canada',
  '/country/usa',
  '/country/australia',
  '/country/uae',
  '/country/denmark',
  '/country/finland',
  '/country/israel',
  '/country/italy',
  '/country/turkey',
  '/tools',
  '/tools/express-entry',
  '/book-meeting',
  '/privacy',
  '/terms',
] as const;

const META: Record<string, Entry> = {
  '/about': {
    en: { title: 'About Us', description: 'VisaRoads pairs founders with mentorship and investor-grade documents to win Startup Visa and global migration cases.' },
    fa: { title: 'درباره ما', description: 'راه‌های ویزای استارتاپ بنیان‌گذاران را با منتورشیپ و اسناد سرمایه‌گذارپسند برای موفقیت در پرونده‌های استارتاپ ویزا و مهاجرت جهانی همراهی می‌کند.' },
  },
  '/services': {
    en: { title: 'Services — Business Plans, Financial Models & Pitch Decks', description: 'Investor-grade business plans, financial projections, and pitch decks engineered to pass immigration scrutiny for startup and entrepreneur visas.' },
    // Spec 05 §1.2 (awaiting approval): the old line («مهندسی‌شده برای قبولی») read as a promise of approval.
    fa: { title: servicesLabels.title, description: servicesLabels.description },
  },
  '/mentorship': {
    en: { title: 'Mentorship & Startup Readiness', description: 'One-on-one mentorship to validate your concept, sharpen your business model, and prepare a fundable, immigration-ready startup.' },
    fa: { title: 'منتورشیپ و آمادگی استارتاپ', description: 'منتورشیپ اختصاصی برای اعتبارسنجی ایده، تقویت مدل کسب‌وکار و آماده‌سازی استارتاپ قابل سرمایه‌گذاری و مهاجرت‌پذیر.' },
  },
  '/partners': {
    en: { title: 'Partner Programme for RCICs and Immigration Lawyers', description: 'You keep the client and legal file; we build the business plan, financial model and pitch deck for Dutch, Finnish, Danish, Flemish and Spanish startup cases.' },
    fa: { title: 'همکاری با مشاوران و وکلای مهاجرت؛ بیزینس‌پلن پرونده‌های استارتاپی', description: 'موکل و پرونده‌ی حقوقی با شما؛ بیزینس‌پلن، مدل مالی، پیچ‌دک و منتورشیپ بنیان‌گذار برای استارتاپ ویزای هلند، فنلاند، دانمارک، فلاندر و اسپانیا با ما.' },
  },
  '/pricing': {
    en: { title: 'Pricing — Startup Visa and Entrepreneur Route Fees', description: 'Our fees for Finland, Denmark, the Netherlands, Spain, Italy, Belgium, Bulgaria, Türkiye, Canada’s PNP and High Impact pilot and US founder routes, per family and per team. Government and third-party costs are listed separately.' },
    fa: { title: 'قیمت‌ها؛ هزینه‌ی استارتاپ ویزای فنلاند، دانمارک، هلند و مسیرهای کارآفرینی', description: 'هزینه‌ی ما برای فنلاند، دانمارک، هلند، اسپانیا، ایتالیا، بلژیک، بلغارستان، ترکیه، PNP کانادا، پایلوت High Impact و آمریکا؛ برای هر خانواده و برای تیم. هزینه‌های دولتی و هزینه‌ی دیگران جدا آمده است.' },
  },
  '/app': {
    en: { title: 'VisaRoads App — Immigration Routes for iOS & Android', description: 'Ten questions, no sign-up: see how you match the published criteria of startup, entrepreneur, talent and study routes in 17 countries, with an official source on every figure. On Google Play now.' },
    fa: { title: 'اپلیکیشن VisaRoads — مسیرهای مهاجرت برای iOS و اندروید', description: 'با ده سؤال و بدون ثبت‌نام ببینید با شرایط منتشرشده‌ی مسیرهای استارتاپی، کارآفرینی، استعداد و تحصیلی در ۱۷ کشور چقدر تطابق دارید؛ با منبع رسمی کنار هر عدد. هم‌اکنون در گوگل پلی.' },
  },
  '/contact': {
    en: { title: 'Contact & Free Advisory', description: 'Talk to a strategic immigration advisor. Request a free advisory to map your fastest, lowest-risk path to global residency.' },
    fa: { title: 'تماس و مشاوره رایگان', description: 'با مشاور استراتژیک مهاجرت گفت‌وگو کنید. درخواست مشاوره رایگان برای ترسیم سریع‌ترین و کم‌ریسک‌ترین مسیر اقامت جهانی.' },
  },
  '/team': {
    en: { title: 'Our Team — Startup Mentors & Advisors', description: 'Meet the VisaRoads team: startup mentors, product managers, and operations leads who prepare founders for startup visa and entrepreneur immigration pathways.' },
    fa: { title: 'تیم ما — منتورهای استارتاپ و مشاوران', description: 'با تیم استارتاپ ویزا رودز آشنا شوید: منتورهای استارتاپ، پروداکت منیجرها و مسئولان عملیات که بنیان‌گذاران را برای ویزای استارتاپ و مسیرهای مهاجرت کارآفرینی آماده می‌کنند.' },
  },
  '/startup-visa-canada': {
    en: {
      title: 'Canada Start-up Visa — paused since 30 June 2026',
      description:
        'IRCC paused the Canada Start-up Visa on 30 June 2026 and takes no new applications. What that means for a file already in progress, the open work permit that is still available, what IRCC has and has not said about the entrepreneur pilot replacing it, and the full requirements kept for reference.',
    },
    fa: {
      title: 'ویزای استارتاپ کانادا — متوقف از ۳۰ ژوئن ۲۰۲۶',
      description:
        'IRCC ویزای استارتاپ کانادا را از ۳۰ ژوئن ۲۰۲۶ متوقف کرده و پرونده‌ی جدید نمی‌پذیرد. این صفحه می‌گوید برای پرونده‌ی در جریان چه معنایی دارد، کدام مجوز کار هنوز باز است، و IRCC درباره‌ی برنامه‌ی جایگزین چه گفته و چه نگفته است.',
    },
  },
  '/startupworkpermit': {
    en: { title: 'Canada Startup Work Permit', description: 'The Startup Visa is paused and closed to new applications. For permanent residence applications already filed: the open work permit that lets you operate your business in Canada while yours is processed.' },
    fa: { title: 'مجوز کار استارتاپی کانادا', description: 'استارتاپ ویزا متوقف است و پرونده‌ی جدید پذیرفته نمی‌شود. این صفحه برای پرونده‌های اقامت دائم ثبت‌شده است: مجوز کار بازی که اجازه می‌دهد هم‌زمان با بررسی پرونده، کسب‌وکارتان را در کانادا اداره کنید.' },
    // A Persian intake form for clients with a filed SUV case, served at an
    // English URL. Useful to them, not a search page, and the wrong language
    // for /en: kept out of the index and the sitemap.
    noindex: true,
  },
  '/pnp': {
    en: { title: 'Provincial Nominee Programs (PNP)', description: 'Compare Canada\'s Provincial Nominee Programs and entrepreneur streams to find the province that fits your capital, skills, and goals.' },
    fa: { title: 'برنامه‌های نامزدی استانی کانادا (PNP)', description: 'مقایسه برنامه‌های نامزدی استانی و مسیرهای کارآفرینی کانادا برای یافتن استان متناسب با سرمایه، تخصص و اهداف شما.' },
  },
  '/pnp/ontario': { en: { title: 'Ontario PNP Entrepreneur Stream 2026: Closed', description: 'Ontario has closed the OINP Entrepreneur Stream; the only open OINP stream needs a job offer. What it means for founders, and the provinces still taking entrepreneurs.' }, fa: { title: 'برنامه استانی انتاریو (OINP)', description: 'مسیرهای کارآفرینی و تجاری برنامه نامزدی مهاجرتی انتاریو: شرایط، آستانه سرمایه‌گذاری و مسیر دریافت نامزدی.' } },
  '/pnp/bc': { en: { title: 'BC PNP Entrepreneur Immigration 2026: Base and Regional Streams', description: 'BC PNP Entrepreneur Immigration Base and Regional streams: net worth, investment and job creation, cited to WelcomeBC, plus where tech workers stand since the Tech draws ended.' }, fa: { title: 'برنامه استانی بریتیش کلمبیا (BC PNP)', description: 'مسیرهای کارآفرینی و تک برنامه نامزدی استانی بریتیش کلمبیا: شرایط، الزامات دارایی خالص و راه‌اندازی کسب‌وکار.' } },
  '/pnp/alberta': { en: { title: 'Alberta PNP (AAIP)', description: 'Alberta Advantage Immigration Program entrepreneur streams: requirements, investment, and routes to permanent residency.' }, fa: { title: 'برنامه استانی آلبرتا (AAIP)', description: 'مسیرهای کارآفرینی برنامه مهاجرتی آلبرتا: شرایط، سرمایه‌گذاری و مسیرهای اقامت دائم.' } },
  '/pnp/saskatchewan': { en: { title: 'Saskatchewan Entrepreneur PNP (SINP): Permanently Closed', description: 'Saskatchewan permanently closed the SINP Entrepreneur and Farm pathways on 27 March 2025. What happens to files in progress, and where to go instead.' }, fa: { title: 'برنامه استانی ساسکاچوان (SINP)', description: 'دسته کارآفرینی برنامه نامزدی مهاجرتی ساسکاچوان: دارایی خالص، سرمایه‌گذاری و توافق‌نامه عملکرد کسب‌وکار.' } },
  '/pnp/manitoba': { en: { title: 'Manitoba PNP (MPNP)', description: 'Manitoba Provincial Nominee Program business investor stream: requirements, deposit, and settlement expectations.' }, fa: { title: 'برنامه استانی مانیتوبا (MPNP)', description: 'مسیر سرمایه‌گذار تجاری برنامه نامزدی استانی مانیتوبا: شرایط، ودیعه و انتظارات استقرار.' } },
  '/pnp/new-brunswick': { en: { title: 'New Brunswick PNP', description: 'New Brunswick entrepreneurial immigration stream: eligibility, business plan, and nomination requirements.' }, fa: { title: 'برنامه استانی نیوبرانزویک', description: 'مسیر مهاجرت کارآفرینی نیوبرانزویک: شرایط، بیزینس پلن و الزامات دریافت نامزدی.' } },
  '/pnp/newfoundland': { en: { title: 'Newfoundland and Labrador Entrepreneur PNP 2026: Requirements', description: 'NL PNP International Entrepreneur and International Graduate Entrepreneur: net worth, investment, the required visit, cited to gov.nl.ca.' }, fa: { title: 'برنامه استانی نیوفاندلند', description: 'مسیرهای کارآفرینی و فارغ‌التحصیل بین‌المللی نیوفاندلند و لابرادور: شرایط و مسیر اقامت دائم.' } },
  '/pnp/nova-scotia': { en: { title: 'Nova Scotia PNP (NSNP)', description: 'Nova Scotia Nominee Program entrepreneur stream: requirements, investment, and business ownership routes.' }, fa: { title: 'برنامه استانی نوا اسکوشیا (NSNP)', description: 'مسیر کارآفرینی برنامه نامزدی نوا اسکوشیا: شرایط، سرمایه‌گذاری و مسیرهای مالکیت کسب‌وکار.' } },
  '/pnp/pei': { en: { title: 'Prince Edward Island PNP (PEI)', description: 'PEI Provincial Nominee Program work permit entrepreneur stream: requirements, investment, and residency.' }, fa: { title: 'برنامه استانی جزیره پرنس ادوارد (PEI)', description: 'مسیر کارآفرینی مجوز کار برنامه نامزدی استانی PEI: شرایط، سرمایه‌گذاری و اقامت.' } },
  '/usa/eb1': { en: { title: 'US EB-1 Extraordinary Ability Green Card', description: 'Direct US Green Card for founders and professionals with extraordinary achievements — no labor certification required.' }, fa: { title: 'گرین کارت نخبگان آمریکا (EB-1)', description: 'گرین کارت مستقیم آمریکا برای بنیان‌گذاران و متخصصان با دستاوردهای خارق‌العاده — بدون نیاز به تأیید کار.' } },
  '/usa/eb2-niw': { en: { title: 'US EB-2 NIW Green Card', description: 'Secure a US Green Card via the National Interest Waiver based on the national importance of your work — no employer sponsor needed.' }, fa: { title: 'گرین کارت منافع ملی آمریکا (EB-2 NIW)', description: 'دریافت گرین کارت آمریکا از طریق معافیت منافع ملی بر اساس اهمیت ملی کارتان — بدون نیاز به اسپانسر کارفرما.' } },
  '/usa/eb5': { en: { title: 'US EB-5 Investor Green Card', description: 'Permanent US residency through qualifying job-creating investment in targeted projects or regional centers.' }, fa: { title: 'گرین کارت سرمایه‌گذاری آمریکا (EB-5)', description: 'اقامت دائم آمریکا از طریق سرمایه‌گذاری اشتغال‌زا در پروژه‌های هدف یا مراکز منطقه‌ای.' } },
  '/europe/netherlands': { en: { title: 'Netherlands Startup Visa', description: 'Dutch residency for innovative founders via a recognized facilitator — build your startup in the heart of Europe.' }, fa: { title: 'ویزای استارتاپ هلند', description: 'اقامت هلند برای بنیان‌گذاران نوآور از طریق فسیلیتیتور تأییدشده — استارتاپ خود را در قلب اروپا بسازید.' } },
  '/europe/finland': { en: { title: 'Finland Startup Visa', description: 'Residency in the world\'s happiest country for innovative tech startups, with a strong support ecosystem.' }, fa: { title: 'ویزای استارتاپ فنلاند', description: 'اقامت در شادترین کشور دنیا برای استارتاپ‌های نوآور تکنولوژی، با اکوسیستم حمایتی قدرتمند.' } },
  '/europe/denmark': { en: { title: 'Start-up Denmark Visa', description: 'Launch your innovative business in Denmark with direct access to advanced Nordic markets and residency.' }, fa: { title: 'ویزای استارتاپ دانمارک', description: 'راه‌اندازی کسب‌وکار نوآور در دانمارک با دسترسی مستقیم به بازارهای پیشرفته اسکاندیناوی و اقامت.' } },
  '/australia/entrepreneur-stream': { en: { title: 'Australia Entrepreneur Pathway', description: 'Australian residency through the Business Innovation and Investment program for innovative entrepreneurs.' }, fa: { title: 'مسیر کارآفرینی استرالیا', description: 'اقامت استرالیا از طریق برنامه نوآوری و سرمایه‌گذاری تجاری برای کارآفرینان نوآور.' } },
  '/country': { en: { title: 'Destination Countries', description: 'Explore startup and entrepreneur immigration pathways across Canada, the USA, Europe, Australia, and the UAE.' }, fa: { title: 'کشورهای مقصد', description: 'مسیرهای مهاجرت استارتاپی و کارآفرینی در کانادا، آمریکا، اروپا، استرالیا و امارات را بررسی کنید.' } },
  '/country/canada': { en: { title: 'Immigrate to Canada', description: 'Canada immigration pathways for founders: Startup Visa, Provincial Nominee Programs, and work permits.' }, fa: { title: 'مهاجرت به کانادا', description: 'مسیرهای مهاجرت کانادا برای بنیان‌گذاران: ویزای استارتاپ، برنامه‌های نامزدی استانی و مجوز کار.' } },
  '/country/usa': { en: { title: 'US Visa Routes for Startup Founders', description: 'Seven US visa routes for startup founders compared: O-1A, E-2, TN, H-1B, L-1A, EB-1A and EB-2 NIW.' }, fa: { title: 'مسیرهای ویزای آمریکا برای فاندرها', description: 'مقایسه‌ی هفت مسیر ویزای آمریکا برای بنیان‌گذاران استارتاپ.' } },
  '/country/australia': { en: { title: 'National Innovation Visa (858): Australia By Invitation', description: 'Permanent residence on day one, no points test and no sponsor — and 248 invitations from 2,166 expressions of interest in the April–June 2026 round. Why it is not a startup visa, where the invitations actually go, and why state nomination is the narrowest lane.' }, fa: { title: 'ویزای نوآوری ملی استرالیا', description: 'ساب‌کلاس ۸۵۸: اقامت دائم از روز اول، بدون سیستم امتیازی و بدون اسپانسر — و یک دعوت‌نامه به ازای هر نُه اعلام علاقه‌مندی.' } },
  '/country/uae': { en: { title: 'Immigrate to the UAE', description: 'UAE residency for investors, founders, and skilled talent — including the long-term Golden Visa.' }, fa: { title: 'مهاجرت به امارات', description: 'اقامت امارات برای سرمایه‌گذاران، بنیان‌گذاران و استعدادهای متخصص — از جمله اقامت طلایی بلندمدت.' } },
  '/country/denmark': { en: { title: 'Denmark Startup Visa 2026', description: '75 permits a year, counted per person. Three expert panellists, four criteria, a 3.5 average to pass. What the permit really costs, why renewal is not a formality, and why permanent residence takes eight years — not five.' }, fa: { title: 'مهاجرت به دانمارک', description: 'سهمیه ۷۵ نفره، پنل سه‌نفره با حد قبولی ۳٫۵، تمکن مالی ۱۵۳٬۲۴۰ کرون، و مسیر هشت‌ساله اقامت دائم — نه پنج‌ساله.' } },
  '/country/finland': { en: { title: 'Finland Startup Visa 2026', description: 'The Finnish Start-up Entrepreneur permit in 2026: Business Finland criteria and the real ~8% approval rate, 2026 proof-of-funds and fees, Fast Track and D visa, family rights, and the five routes to permanent residence.' }, fa: { title: 'مهاجرت به فنلاند', description: 'مسیرهای اقامت فنلاند برای استارتاپ‌های نوآور تکنولوژی از طریق مجوز استارتاپ فنلاند.' } },
  '/country/israel': { en: { title: 'Israel Innovation Visa: The Landing Pad Is The Gate', description: 'The B/2 Innovation visa explained: two years of residence and no work permit, acceptance by an approved landing pad before the Innovation Authority will look at your file, Tnufa and incubator funding, conversion to B/1 — and who Israeli law bars from the route entirely.' }, fa: { title: 'ویزای نوآوری اسرائیل', description: 'برنامه‌ی ویزای نوآوری اسرائیل، سکوهای فرود، بودجه‌ی تنوفا — و اینکه چرا این مسیر برای دارنده‌ی پاسپورت ایرانی باز نیست.' } },
  '/country/italy': { en: { title: 'Italia Startup Visa: Thirty Days, And A Cap Nobody Mentions', description: 'The MIMIT committee decides in 30 days on documents alone — no interview. €50,000 for the whole team, €100,000 to join an existing startup, and a hard ceiling of five certificates per venture. Plus what changed under Law 193/2024, why consultancy businesses are now refused outright, and the three-month clock on the nulla osta.' }, fa: { title: 'ویزای استارتاپ ایتالیا', description: 'کمیته‌ی فنی MIMIT ظرف ۳۰ روز و فقط از روی اسناد تصمیم می‌گیرد؛ ۵۰٬۰۰۰ یورو برای کل تیم، سقف پنج بنیان‌گذار، و مهلت سه‌ماهه‌ی نولااوستا.' } },
  '/country/turkey': { en: { title: 'Türkiye Tech Visa: Three Years, And 22 Startups', description: 'A three-year work permit — the longest first permit of any route here — decided by a technopark jury rather than the Ministry. The 20% shareholding and TRY 500,000 conditions, the five-Turkish-employees question nobody answers straight, and the 22 foreign startups admitted in eighteen months.' }, fa: { title: 'تک‌ویزای ترکیه', description: 'مجوز کار تا سه سال، ارزیابی با کمیته‌ی داوران تکنوپارک — و بیست‌ودو استارتاپ در هجده ماه.' } },
  '/privacy': { en: { title: 'Privacy Policy', description: 'How VisaRoads collects, uses, and protects your personal information.' }, fa: { title: 'سیاست حریم خصوصی', description: 'نحوه جمع‌آوری، استفاده و حفاظت از اطلاعات شخصی شما توسط راه‌های ویزای استارتاپ.' } },
  '/terms': { en: { title: 'Terms of Service', description: 'The terms and conditions governing your use of the VisaRoads website and services.' }, fa: { title: 'شرایط استفاده از خدمات', description: 'شرایط و ضوابط حاکم بر استفاده شما از وب‌سایت و خدمات راه‌های ویزای استارتاپ.' } },
  '/book-meeting': {
    en: { title: 'Book a Free Startup Consultation', description: 'Book a free 60-minute online startup consultation on Google Meet. Pick a time in the calendar; the meeting link arrives by email after booking.' },
    fa: { title: 'رزرو جلسه مشاوره رایگان استارتاپ', description: 'یک جلسه‌ی آنلاین ۶۰ دقیقه‌ای و رایگان مشاوره‌ی استارتاپ در گوگل میت رزرو کنید؛ لینک جلسه پس از رزرو به ایمیلتان می‌آید.' },
  },
  '/webinar': {
    en: { title: 'Startup Visa Canada Webinar', description: `Our online meetup on what the Startup Visa pause of ${SUV_PAUSED_ON_LABEL} means for applications already filed, the routes still open to new applicants, and live questions.` },
    fa: { title: 'وبینار استارتاپ ویزای کانادا', description: 'دورهمی آنلاین درباره‌ی معنای توقف استارتاپ ویزای کانادا برای پرونده‌های ثبت‌شده، مسیرهایی که هنوز باز است، و پرسش و پاسخ زنده.' },
  },
  '/unsubscribe': {
    en: { title: 'Unsubscribe from Newsletter', description: 'Confirm your email address to stop receiving marketing emails from VisaRoads.' },
    fa: { title: 'لغو عضویت از خبرنامه', description: 'برای توقف دریافت ایمیل‌های بازاریابی راه‌های ویزای استارتاپ، نشانی ایمیل خود را تأیید کنید.' },
    noindex: true,
  },
  '/landing': { en: { title: 'Start Your Global Mobility Journey', description: 'Map your fastest, lowest-risk path to global residency with mentorship and investor-grade documents.' }, fa: { title: 'سفر مهاجرت جهانی خود را آغاز کنید', description: 'سریع‌ترین و کم‌ریسک‌ترین مسیر اقامت جهانی را با منتورشیپ و اسناد سرمایه‌گذارپسند ترسیم کنید.' } },
  '/landing/pnp-landing': { en: { title: 'Canada PNP Assessment', description: 'Discover which Canadian Provincial Nominee Program fits your profile, capital, and goals.' }, fa: { title: 'ارزیابی برنامه استانی کانادا (PNP)', description: 'کشف کنید کدام برنامه نامزدی استانی کانادا با پروفایل، سرمایه و اهداف شما هماهنگ است.' } },
  '/landing/pnp-landing/pnp-brochure': { en: { title: 'Canada PNP Brochure', description: 'A concise overview of Canada\'s Provincial Nominee Programs for entrepreneurs and investors.' }, fa: { title: 'بروشور برنامه استانی کانادا', description: 'مروری فشرده بر برنامه‌های نامزدی استانی کانادا برای کارآفرینان و سرمایه‌گذاران.' } },
  '/landing/pnp-landing/pnp-farsi': { en: { title: 'Canada PNP (Farsi)', description: 'Canadian Provincial Nominee Programs explained for Persian-speaking entrepreneurs.' }, fa: { title: 'برنامه استانی کانادا (فارسی)', description: 'توضیح برنامه‌های نامزدی استانی کانادا برای کارآفرینان فارسی‌زبان.' } },
  '/login': { en: { title: 'Login', description: 'Sign in to your account.' }, fa: { title: 'ورود', description: 'به حساب کاربری خود وارد شوید.' }, noindex: true },
};

function titleFromPath(path: string): string {
  const last = path.split('/').filter(Boolean).pop() || 'VisaRoads';
  return last.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

/** The title and description a path is published with, or null if it has no entry. */
export function pageCopy(path: string, locale: string): { title: string; description: string } | null {
  const entry = META[path];
  if (!entry) return null;
  return locale === 'fa' ? entry.fa : entry.en;
}

export function metaFor(path: string, locale: string): Metadata {
  const isRtl = locale === 'fa';
  const entry = META[path];
  if (!entry) {
    return buildMetadata({
      locale,
      path,
      title: titleFromPath(path),
      description: isRtl
        ? 'راه‌های ویزای استارتاپ — منتورشیپ و آمادگی استارتاپ برای ویزای استارتاپ و برنامه‌های مهاجرت جهانی.'
        : 'VisaRoads — mentorship and startup readiness for Startup Visa and global migration programs.',
    });
  }
  const copy = isRtl ? entry.fa : entry.en;
  return buildMetadata({ locale, path, title: copy.title, description: copy.description, noindex: entry.noindex });
}
