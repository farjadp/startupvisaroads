'use server';

// ============================================================================
// Contact form (/contact, /fa/contact). A lead is delivered two ways, either
// is enough for the visitor to see success:
//   1. saved to the ContactLead table (read at /admin/contact-leads), FIRST;
//   2. a plain-text notice to the team's Telegram chat.
// Only when both fail does the visitor see the error box. Spam guard: a hidden
// `website` honeypot (filled = pretend success, store nothing) and 5 sends per
// visitor per 10 minutes (in-memory, lib/rateLimit.ts, keyed like own booking).
// ============================================================================
import { headers } from 'next/headers';
import prisma from '@/lib/prisma';
import { reportLead } from '@/lib/openaiAds';
import { leadSourceLine } from '@/lib/lead-source';
import { rateLimit } from '@/lib/rateLimit';
import { clientIpBucket } from '@/lib/client-ip';

type Result = { success: boolean; message: string; eventId?: string };

const field = (formData: FormData, key: string, max: number) => String(formData.get(key) ?? '').trim().slice(0, max);

/** The form's own hidden `locale`, else the page the form sat on, else "unknown". */
function leadLocale(formData: FormData, h: Headers): string {
    const own = field(formData, 'locale', 5);
    if (own === 'fa' || own === 'en') return own;
    const m = (h.get('referer') ?? '').match(/^https?:\/\/[^/]+\/(fa|en)(\/|$|\?)/);
    return m ? m[1] : 'unknown';
}

async function notifyTelegram(text: string): Promise<boolean> {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!token || !chatId) {
        console.error('contact: Telegram credentials missing');
        return false;
    }
    try {
        // Plain text (no parse_mode) so user input can never inject Telegram markup.
        const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: chatId, text }),
            signal: AbortSignal.timeout(10_000),
        });
        if (!response.ok) {
            console.error('contact: Telegram API error', response.status, await response.text().catch(() => ''));
            return false;
        }
        return true;
    } catch (error) {
        console.error('contact: Telegram network error', error);
        return false;
    }
}

export async function sendContactForm(formData: FormData): Promise<Result> {
    // Honeypot: people never see this field; bots fill it. Pretend success.
    if (field(formData, 'website', 200)) return { success: true, message: 'Inquiry received.' };

    const h = await headers();
    if (!rateLimit(`contact:${clientIpBucket(h)}`, 5, 10 * 60_000).ok) {
        return { success: false, message: 'Too many messages. Please try again in a few minutes.' };
    }

    const name = field(formData, 'name', 200);
    const company = field(formData, 'company', 200);
    const email = field(formData, 'email', 200);
    const phone = field(formData, 'phone', 50);
    const objective = field(formData, 'objective', 200);
    const brief = field(formData, 'brief', 4000);

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!name || !emailOk) {
        return { success: false, message: 'Please provide a valid name and email.' };
    }

    const source = leadSourceLine(formData);

    // 1. Save first, so a Telegram outage never loses the lead.
    let leadId: string | null = null;
    try {
        const lead = await prisma.contactLead.create({
            data: {
                locale: leadLocale(formData, h),
                name,
                email,
                phone: phone || null,
                company: company || null,
                objective: objective || null,
                brief: brief || null,
                source: source ? source.replace(/^📍 Came from: /, '') : null,
            },
            select: { id: true },
        });
        leadId = lead.id;
    } catch (error) {
        console.error('contact: saving the lead failed', error);
    }

    // 2. Then tell the team.
    const text = `📩 New Contact Form Submission
----------------------------
👤 Name: ${name}
🏢 Company: ${company}
📧 Email: ${email}
📱 Phone: ${phone}
🎯 Objective: ${objective}${source ? `\n${source}` : ''}${leadId ? '' : '\n⚠️ Not saved to the database: this message is the only copy.'}
📝 Brief:
${brief}`;
    const telegramSent = await notifyTelegram(text);

    if (leadId && telegramSent) {
        try {
            await prisma.contactLead.update({ where: { id: leadId }, data: { telegramSent: true } });
        } catch (error) {
            console.error('contact: marking the lead as sent failed', error);
        }
    }

    if (!leadId && !telegramSent) {
        return { success: false, message: 'We could not receive your message. Please try again or write to us on Telegram.' };
    }

    return { success: true, message: 'Inquiry received.', eventId: await reportLead({ email, phone, name }) };
}
