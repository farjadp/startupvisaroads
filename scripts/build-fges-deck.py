"""
scripts/build-fges-deck.py

Builds the two downloadable slide decks offered on the Alberta Foreign Graduate
Entrepreneur guide (/en and /fa .../pnp/alberta/foreign-graduate-entrepreneur).
They replace Farjad's first drafts, whose figures did not all match alberta.ca.
Every figure here is on the guide too (content/*/pnp-alberta-fges.ts, checked
2 December 2026): when one changes there, change it here and run this again.

Needs: pip install playwright, Google Chrome, Vazirmatn installed, and network
access for the two Latin brand fonts.
Usage: python3 scripts/build-fges-deck.py [out-dir]
"""
import html
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'public/fa/downloads'
CONTACT = '© 2026 VisaRoads Inc. · visaroads.com · farjad@visaroads.com · Telegram @visaroads'
URL = 'visaroads.com/{}/pnp/alberta/foreign-graduate-entrepreneur'
FA = str.maketrans('0123456789', '۰۱۲۳۴۵۶۷۸۹')

EN = dict(
    title='Alberta’s Foreign Graduate Entrepreneur Stream',
    sub='The route, the points, the money and the mistakes, in twelve pages',
    checked='Checked on alberta.ca, 2 December 2026. General information, not immigration advice.',
    s2=('You run the business first. Permanent residence comes after.', [
        ('Enter the pool', 'A designated agency recommends you, then you submit an Expression of Interest (EOI).'),
        ('Get invited', 'Alberta invites the highest-ranking candidates. You have 90 days to apply.'),
        ('Run the business', 'At least 12 months in Alberta, on a work permit.'),
        ('Be nominated', 'Alberta nominates you. IRCC decides on permanent residence.')]),
    s3=('Four parties, four different decisions', [
        ('You', 'Own at least 34% or 51%, invest, live in Alberta and manage the business every day.'),
        ('Designated agency', 'Recommends you before the EOI and evaluates your plan if you are invited. There are three: Elite Global Group, Empowered Startups and Platform Calgary.'),
        ('Alberta (AAIP)', 'Ranks, invites, assesses the business, signs the performance agreement and nominates.'),
        ('IRCC', 'Decides on the work permit and on permanent residence.')]),
    s4=('Ten minimums. Missing one ends the file.', [
        ('Degree', 'from outside Canada, finished in the last 10 years'), ('Language', 'CLB 5 in all four skills, test under 2 years old'),
        ('Experience', '6 months full-time, owning or managing a business'), ('Sector', 'one of Alberta’s eight'),
        ('Ownership', '34% urban, 51% regional'), ('Investment', 'CAD 100,000 urban, 50,000 regional'),
        ('Presence', 'live in Alberta and run the business there'), ('Plan and deck', 'projected financials, a 10-minute pitch deck'),
        ('Settlement funds', 'six months of living money'), ('Agency letter', 'goes in with the EOI')]),
    s5=('Calgary and Edmonton, or the rest of Alberta', 'The line is the census metropolitan area of the two cities, not a town’s population.',
        ('Calgary or Edmonton area', 'Everywhere else'), [('Minimum investment', 'CAD 100,000', 'CAD 50,000'), ('Your share', '34% or more', '51% or more'),
        ('Points for investing CAD 100,000', '5', '11')], 'In both, any partner must be a Canadian citizen or permanent resident.'),
    s6=('Where the 200 points are', [('Business plan', 40, 0), ('Education', 35, 0), ('Business experience', 35, 0), ('Language', 30, 0),
        ('Initial investment', 25, 1), ('Further investment', 20, 1), ('Jobs created', 15, 1)], 'What you bring', 'What you promise',
        'Alberta publishes no cut-off and no lowest invited score for this stream. The 60 promised points can become legal commitments.'),
    s7=('What a designated agency reviews', [('Need', 'Do people in this market want it?'), ('Entry', 'Can you enter the market in the short to medium term?'),
        ('Customers', 'Who buys first, and how do you reach them?'), ('Growth', 'How will you develop the business?'),
        ('Partners', 'Which key partnerships help you?'), ('Money', 'Can you fund building and running it?')]),
    s8=('The official costs', [('CAD 200', 'each Expression of Interest'), ('CAD 3,500', 'Business Application, if invited'), ('CAD 155', 'work permit, to IRCC'), ('CAD 1,590', 'permanent residence, per adult')],
        'Settlement funds for six months, in a city of 500,000 or more', [('One person', 'CAD 12,960'), ('Family of four', 'CAD 24,083')],
        'Living money is separate from the investment. Agencies, tests, translations and a licensed representative are extra.'),
    s9=('The clocks after you submit', [('24 hours', 'to pay CAD 200 after the EOI'), ('12 months', 'before an uninvited EOI expires'), ('90 days', 'from invitation to the Business Application'), ('24 hours', 'to pay CAD 3,500 after that application'),
        ('14 days', 'to sign the performance agreement'), ('3 months', 'from the letter of support to the work permit application'), ('12 months', 'from the approval letter to arrive in Alberta'), ('6 months', 'from nomination to the permanent residence application')]),
    s10=('Which businesses fit', 'Eight sectors', ['Technology', 'Aerospace', 'Financial services', 'Energy', 'Agriculture', 'Tourism', 'Life sciences', 'Pharmaceuticals'],
        'Not accepted', ['Home-based businesses', 'Seasonal or project-based work', 'Passive investment', 'Payday loans, cheque cashing, used goods', 'Insurance or business brokerage', 'Buying through a succession plan']),
    s11=('Four weak spots in a plan', 'Our own reading of Alberta’s criteria, not an official list.', [
        ('No first customer', 'Name who buys first, at what price, and how you reach them. Alberta suggests ten pages.'),
        ('A founder who does not match', 'Show the line from your degree and work to this business.'),
        ('A market that could be anywhere', 'Use Alberta competitors, Alberta prices and talks with Alberta buyers.'),
        ('Targets that depend on others', 'The agreement is written from your plan. Once signed, only its term can be extended.')]),
    s12=('The 2026 places are gone. Check before you pay.', [('41', 'nominations in 2026, all Alberta entrepreneur streams together'), ('0', 'left on 16 December 2026'), ('210', 'business applications in process')],
        'In this order: do you meet every minimum, is the business eligible, and does an agency take companies at your stage? Meeting the minimums does not bring an invitation.',
        'Calculator, full tables and official sources:', 'VisaRoads prepares the business. Immigration work belongs to a licensed representative. We are independent of the three agencies.'),
)
FA_ = dict(
    title='مسیر کارآفرین فارغ‌التحصیل خارجی آلبرتا',
    sub='مسیر، امتیاز، پول و اشتباه‌ها در دوازده صفحه',
    checked='بررسی‌شده در ۲ دسامبر ۲۰۲۶ از روی سایت رسمی آلبرتا. اطلاعات عمومی است، نه مشاوره‌ی مهاجرتی.',
    s2=('اول کسب‌وکار را می‌گردانید، بعد نوبت اقامت دائم است', [
        ('ورود به استخر', 'یک نهاد تعیین‌شده توصیه‌نامه می‌دهد و بعد EOI را ثبت می‌کنید.'),
        ('دعوت', 'آلبرتا بالاترین رتبه‌ها را دعوت می‌کند. ۹۰ روز برای پرونده وقت دارید.'),
        ('اداره‌ی کسب‌وکار', 'دست‌کم ۱۲ ماه در آلبرتا، با مجوز کار.'),
        ('نامزدی', 'آلبرتا نامزدتان می‌کند و IRCC درباره‌ی اقامت دائم تصمیم می‌گیرد.')]),
    s3=('چهار طرف، چهار تصمیم جدا', [
        ('شما', 'دست‌کم ۳۴ یا ۵۱ درصد سهم دارید، سرمایه می‌گذارید، در آلبرتا زندگی می‌کنید و هر روز کار را می‌گردانید.'),
        ('نهاد تعیین‌شده', 'پیش از EOI توصیه‌نامه می‌دهد و اگر دعوت شوید بیزینس‌پلن را ارزیابی می‌کند. سه نهاد هست: Elite Global Group\u200f، Empowered Startups و Platform Calgary.'),
        ('آلبرتا (AAIP)', 'رتبه‌بندی و دعوت می‌کند، کسب‌وکار را می‌سنجد، توافق‌نامه را امضا می‌کند و نامزد می‌کند.'),
        ('IRCC', 'درباره‌ی مجوز کار و اقامت دائم تصمیم می‌گیرد.')]),
    s4=('ده حداقل؛ نبودِ هر کدام پرونده را متوقف می‌کند', [
        ('مدرک', 'از خارج از کانادا، تمام‌شده در ده سال اخیر'), ('زبان', 'CLB 5 در هر چهار مهارت، آزمون زیر دو سال'),
        ('سابقه', '۶ ماه تمام‌وقت مالکیت یا مدیریت کسب‌وکار'), ('حوزه', 'یکی از هشت حوزه‌ی آلبرتا'),
        ('مالکیت', '۳۴ درصد شهری، ۵۱ درصد منطقه‌ای'), ('سرمایه', '۱۰۰ هزار دلار شهری، ۵۰ هزار منطقه‌ای'),
        ('حضور', 'زندگی در آلبرتا و اداره‌ی کار از همان‌جا'), ('پلن و پیچ‌دک', 'پیش‌بینی مالی و پیچ‌دک ده‌دقیقه‌ای'),
        ('تمکن مالی', 'هزینه‌ی شش ماه زندگی'), ('توصیه‌نامه', 'همراه EOI فرستاده می‌شود')]),
    s5=('کلگری و ادمونتون، یا بقیه‌ی آلبرتا', 'مرز، محدوده‌ی کلان‌شهری این دو شهر است، نه جمعیت محل.',
        ('محدوده‌ی کلگری یا ادمونتون', 'بقیه‌ی آلبرتا'), [('حداقل سرمایه', '۱۰۰٬۰۰۰ دلار', '۵۰٬۰۰۰ دلار'), ('سهم شما', '۳۴ درصد یا بیشتر', '۵۱ درصد یا بیشتر'),
        ('امتیاز ۱۰۰ هزار دلار سرمایه', '۵', '۱۱')], 'در هر دو حالت، شریک باید شهروند یا مقیم دائم کانادا باشد.'),
    s6=('۲۰۰ امتیاز کجاست؟', [('بیزینس‌پلن', 40, 0), ('تحصیلات', 35, 0), ('سابقه‌ی کسب‌وکار', 35, 0), ('زبان', 30, 0),
        ('سرمایه‌گذاری اولیه', 25, 1), ('سرمایه‌گذاری بعدی', 20, 1), ('شغل‌های جدید', 15, 1)], 'آنچه دارید', 'آنچه قول می‌دهید',
        'آلبرتا برای این مسیر نه حد نصابی اعلام کرده و نه پایین‌ترین امتیاز دعوت‌شده را. آن ۶۰ امتیازِ قولی ممکن است تعهد حقوقی شود.'),
    s7=('نهاد تعیین‌شده چه چیزی را بررسی می‌کند؟', [('نیاز', 'کسی در این بازار آن را می‌خواهد؟'), ('ورود', 'در کوتاه‌مدت تا میان‌مدت وارد بازار می‌شوید؟'),
        ('مشتری', 'اولین خریدار کیست و چطور به او می‌رسید؟'), ('رشد', 'کسب‌وکار را چطور توسعه می‌دهید؟'),
        ('شریک', 'کدام همکاری‌های کلیدی کمکتان می‌کند؟'), ('پول', 'هزینه‌ی ساخت و اداره‌اش را دارید؟')]),
    s8=('هزینه‌های رسمی، به دلار کانادا', [('۲۰۰ دلار', 'هر بار ثبت EOI'), ('۳٬۵۰۰ دلار', 'پرونده‌ی کسب‌وکار، اگر دعوت شوید'), ('۱۵۵ دلار', 'مجوز کار، به IRCC'), ('۱٬۵۹۰ دلار', 'اقامت دائم، هر بزرگسال')],
        'تمکن شش‌ماهه در شهر ۵۰۰ هزار نفری و بزرگ‌تر', [('یک نفر', '۱۲٬۹۶۰ دلار'), ('خانواده‌ی چهارنفره', '۲۴٬۰۸۳ دلار')],
        'پول زندگی از سرمایه‌ی کسب‌وکار جداست. نهاد تعیین‌شده، آزمون، ترجمه و نماینده‌ی مجاز هم هزینه‌ی خودشان را دارند.'),
    s9=('مهلت‌ها بعد از ثبت', [('۲۴ ساعت', 'پرداخت ۲۰۰ دلار بعد از EOI'), ('۱۲ ماه', 'اعتبار EOI اگر دعوت نشوید'), ('۹۰ روز', 'از دعوت تا پرونده‌ی کسب‌وکار'), ('۲۴ ساعت', 'پرداخت ۳٬۵۰۰ دلار بعد از آن پرونده'),
        ('۱۴ روز', 'امضای توافق‌نامه‌ی عملکرد'), ('۳ ماه', 'از نامه‌ی حمایت تا درخواست مجوز کار'), ('۱۲ ماه', 'از نامه‌ی تأیید تا ورود به آلبرتا'), ('۶ ماه', 'از نامزدی تا درخواست اقامت دائم')]),
    s10=('کدام کسب‌وکار جا می‌شود؟', 'هشت حوزه', ['فناوری', 'هوافضا', 'خدمات مالی', 'انرژی', 'کشاورزی', 'گردشگری', 'علوم زیستی', 'داروسازی'],
        'پذیرفته نیست', ['کسب‌وکار خانگی', 'کار فصلی یا پروژه‌ای', 'سرمایه‌گذاری بدون مدیریت فعال', 'وام روزپرداخت، نقد کردن چک، کالای دست‌دوم', 'کارگزاری بیمه یا کسب‌وکار', 'خرید در قالب طرح جانشینی']),
    s11=('چهار نقطه‌ضعف در بیزینس‌پلن', 'برداشت ما از معیارهای آلبرتاست، نه فهرست رسمی.', [
        ('اولین مشتری ندارد', 'بنویسید اول به چه کسی، با چه قیمتی می‌فروشید و چطور به او می‌رسید. آلبرتا ده صفحه پیشنهاد می‌کند.'),
        ('بنیان‌گذار به ایده نمی‌خورد', 'نشان بدهید مدرک و کار قبلی‌تان چطور به این کسب‌وکار رسیده است.'),
        ('بازارش می‌تواند هر جای دنیا باشد', 'از رقیب‌ها و قیمت‌های خود آلبرتا و گفت‌وگو با خریدار همان‌جا استفاده کنید.'),
        ('هدفش دست دیگران است', 'توافق‌نامه از روی پلن نوشته می‌شود و بعد از امضا فقط مدتش قابل تمدید است.')]),
    s12=('سهمیه‌ی ۲۰۲۶ تمام شده؛ پیش از پرداخت بررسی کنید', [('۴۱', 'نامزدی در ۲۰۲۶ برای همه‌ی مسیرهای کارآفرینی آلبرتا'), ('۰', 'جای مانده در ۱۶ دسامبر ۲۰۲۶'), ('۲۱۰', 'پرونده‌ی کسب‌وکار در جریان بررسی')],
        'به این ترتیب بررسی کنید: همه‌ی حداقل‌ها را دارید؟ کسب‌وکارتان پذیرفته است؟ نهادی شرکتی در مرحله‌ی شما را می‌پذیرد؟ داشتن حداقل‌ها به معنی دعوت شدن نیست.',
        'ماشین‌حساب، جدول‌های کامل و منابع رسمی:', 'VisaRoads کسب‌وکار را آماده می‌کند. کار مهاجرتی با نماینده‌ی مجاز است. از هر سه نهاد مستقلیم.'),
)

CSS = '''
@font-face{font-family:Estedad;font-weight:700;src:url(file://%(f)s/Estedad-Bold.woff2)}
@font-face{font-family:Estedad;font-weight:900;src:url(file://%(f)s/Estedad-Black.woff2)}
@page{size:1280px 720px;margin:0}*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact}
body{font-family:'Space Grotesk',Vazirmatn,sans-serif;color:#1a1a1a;font-size:21px;line-height:1.5}
[dir=rtl] body,body[dir=rtl]{font-family:Vazirmatn,sans-serif;line-height:1.75}
section{width:1280px;height:720px;padding:64px 72px 60px;position:relative;background:#F2F0E9;break-after:page;overflow:hidden;display:flex;flex-direction:column}
section:last-child{break-after:auto}
section.ink{background:#1a1a1a;color:#F2F0E9}
h1,h2,.big{font-family:'DM Serif Display',serif;font-weight:400;line-height:1.12}
[dir=rtl] h1,[dir=rtl] h2,[dir=rtl] .big{font-family:Estedad,Vazirmatn,sans-serif;font-weight:900;line-height:1.4}
h1{font-size:76px;max-width:980px}h2{font-size:46px;max-width:1080px}
[dir=rtl] h1{font-size:64px}[dir=rtl] h2{font-size:38px}
h2+*{margin-top:34px}.rule{width:96px;height:8px;background:#CCFF00;margin-bottom:22px;flex:none}
footer{position:absolute;inset-inline:72px;bottom:24px;display:flex;justify-content:space-between;font-size:13px;opacity:.7;direction:ltr}
.g{display:grid;gap:18px;flex:1;margin-bottom:22px}.c2{grid-template-columns:1fr 1fr}.c3{grid-template-columns:repeat(3,1fr)}.c4{grid-template-columns:repeat(4,1fr)}
.card{background:#fff;border:1px solid #1a1a1a33;border-radius:16px;padding:24px 26px}
.card b{display:block;font-size:25px;line-height:1.35;margin-bottom:8px}
.n{font-family:'DM Serif Display',serif;font-size:40px;line-height:1;display:block;margin-bottom:16px}
[dir=rtl] .n{font-family:Estedad;font-weight:900;font-size:34px}
.min{gap:0 48px;align-content:space-between}.min div{border-top:1px solid #1a1a1a40;padding:10px 0}.min b{display:block;font-size:22px;line-height:1.35}
.note{font-size:19px;max-width:1050px;margin-bottom:24px}
table{border-collapse:collapse;width:100%%;font-size:26px}td,th{text-align:start;padding:18px;border-bottom:1px solid #1a1a1a40}th{font-size:21px}td+td{font-weight:700}
.bar{display:grid;grid-template-columns:260px 1fr 56px;align-items:center;gap:20px;font-size:22px}.bar i{display:block;height:28px;border-radius:6px;background:#1a1a1a}.bar i.p{background:repeating-linear-gradient(45deg,#1a1a1a 0 3px,#CCFF00 3px 11px);border:2px solid #1a1a1a}
.key{display:flex;gap:36px;font-size:19px;margin:22px 0 12px}.key i{display:inline-block;width:20px;height:20px;border-radius:5px;background:#1a1a1a;vertical-align:-4px;margin-inline-end:10px}.key i.p{background:repeating-linear-gradient(45deg,#1a1a1a 0 3px,#CCFF00 3px 8px);border:2px solid #1a1a1a}
.big{font-size:42px;display:block;white-space:nowrap;margin-bottom:6px}[dir=rtl] .big{font-size:38px}
ul{list-style:none}ul.two{display:grid;grid-template-columns:1fr 1fr;gap:14px 24px}ul.two li{padding:16px 0}li{padding:9px 0;border-top:1px solid #1a1a1a33}.ink .big{color:#CCFF00}
''' 

e = html.escape


def slides(t, lang):
    n = (lambda x: str(x).translate(FA)) if lang == 'fa' else str
    cards = lambda items, cols, num=False: f'<div class="g c{cols}">' + ''.join(
        f'<div class="card">{f"<span class=n>{n(i)}</span>" if num else ""}<b>{e(a)}</b>{e(b)}</div>' for i, (a, b) in enumerate(items, 1)) + '</div>'
    h = lambda s: f'<div class="rule"></div><h2>{e(s)}</h2>'
    yield 'ink', f'<div style="margin:auto 0"><div class="rule"></div><h1>{e(t["title"])}</h1><p style="font-size:28px;margin-top:26px">{e(t["sub"])}</p><p style="margin-top:56px;font-size:19px;opacity:.8">{e(t["checked"])}</p></div>'
    yield '', h(t['s2'][0]) + cards(t['s2'][1], 4, True)
    yield '', h(t['s3'][0]) + cards(t['s3'][1], 2)
    yield '', h(t['s4'][0]) + '<div class="g c2 min">' + ''.join(f'<div><b>{n(i)}. {e(a)}</b>{e(b)}</div>' for i, (a, b) in enumerate(t['s4'][1], 1)) + '</div>'
    a, sub, heads, rows, note = t['s5']
    yield '', h(a) + f'<p class="note">{e(sub)}</p><table><tr><th></th>' + ''.join(f'<th>{e(x)}</th>' for x in heads) + '</tr>' + ''.join('<tr>' + ''.join(f'<td>{e(x)}</td>' for x in r) + '</tr>' for r in rows) + f'</table><p class="note" style="margin-top:34px">{e(note)}</p>'
    a, bars, k1, k2, note = t['s6']
    yield '', h(a) + '<div class="g" style="gap:8px;margin-bottom:0">' + ''.join(f'<div class="bar"><span>{e(x)}</span><i class="{"p" if p else ""}" style="width:{v*2.5}%"></i><b>{n(v)}</b></div>' for x, v, p in bars) + f'</div><p class="key"><span><i></i>{e(k1)}: {n(140)}</span><span><i class="p"></i>{e(k2)}: {n(60)}</span></p><p class="note">{e(note)}</p>'
    yield '', h(t['s7'][0]) + cards(t['s7'][1], 3, True)
    a, fees, sh, st, note = t['s8']
    tile = lambda x, y: f'<div class="card" style="padding:18px 26px"><span class="big">{e(x)}</span>{e(y)}</div>'
    yield '', h(a) + '<div class="g c4" style="flex:none">' + ''.join(tile(*x) for x in fees) + f'</div><p style="font-weight:700;margin-bottom:14px">{e(sh)}</p><div class="g c2" style="flex:none">' + ''.join(tile(y, x) for x, y in st) + f'</div><p class="note">{e(note)}</p>'
    yield '', h(t['s9'][0]) + '<div class="g c4">' + ''.join(tile(*x) for x in t['s9'][1]) + '</div>'
    a, h1, l1, h2, l2 = t['s10']
    col = lambda hh, l: f'<div class="card"><b>{e(hh)}</b><ul class="{"two" if len(l) > 6 else ""}">' + ''.join(f'<li>{e(x)}</li>' for x in l) + '</ul></div>'
    yield '', h(a) + f'<div class="g c2">{col(h1, l1)}{col(h2, l2)}</div>'
    yield '', h(t['s11'][0]) + f'<p class="note">{e(t["s11"][1])}</p>' + cards(t['s11'][2], 2)
    a, nums, body, more, who = t['s12']
    yield 'ink', h(a) + '<div class="g c3" style="flex:none">' + ''.join(f'<div><span class="big" style="font-size:84px">{e(x)}</span>{e(y)}</div>' for x, y in nums) + f'</div><p style="margin-top:20px;font-size:23px">{e(body)}</p><p style="margin-top:26px">{e(more)}<br><a style="color:#CCFF00" dir="ltr" href="https://{URL.format(lang)}">{URL.format(lang)}</a></p><p style="margin-top:22px;font-size:18px;opacity:.8">{e(who)}</p>'


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome')
        for lang, t in (('en', EN), ('fa', FA_)):
            d = 'rtl' if lang == 'fa' else 'ltr'
            ss = list(slides(t, lang))
            body = ''.join(f'<section class="{c}">{s}<footer><span>{e(CONTACT)}</span><span>{i} / {len(ss)}</span></footer></section>' for i, (c, s) in enumerate(ss, 1))
            doc = f'<!doctype html><html lang="{lang}" dir="{d}"><head><meta charset="utf-8"><title>{e(t["title"])} | VisaRoads</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Space+Grotesk:wght@400;700&display=block"><style>{CSS % {"f": ROOT / "public/fonts"}}</style></head><body>{body}</body></html>'
            tmp = OUT / f'.fges-{lang}.html'
            tmp.write_text(doc, encoding='utf-8')
            try:
                pg = b.new_page(viewport={'width': 1280, 'height': 720})
                pg.goto(tmp.as_uri(), wait_until='networkidle')
                pg.evaluate('document.fonts.ready')
                # A slide whose content runs past the footer is a bug, not a style.
                over = pg.evaluate('''() => [...document.querySelectorAll('section')].map((s, i) => { const f = s.querySelector('footer').getBoundingClientRect().top; return [i + 1, Math.max(...[...s.querySelectorAll('*:not(footer):not(footer *)')].map(x => x.getBoundingClientRect().bottom)) - f] }).filter(x => x[1] > 0)''')
                if over:
                    raise SystemExit(f'{lang}: content overlaps the footer on {over}')
                pg.pdf(path=str(OUT / f'visaroads-alberta-fges-guide-{lang}.pdf'), prefer_css_page_size=True, print_background=True, tagged=True)
            finally:
                tmp.unlink(missing_ok=True)
        b.close()


main()
