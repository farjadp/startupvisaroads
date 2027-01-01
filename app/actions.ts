'use server'

import { reportLead } from '@/lib/openaiAds';
import { formRateLimited } from '@/lib/forms/guard';

/** One line of user text: a string, trimmed, single-line, capped. */
const line = (v: unknown, max = 200) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
/** A percentage from the browser: a whole number 0–100, or 0. */
const pct = (v: unknown) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0;
};

export async function sendTelegramNotification(rawForm: unknown, rawResults: unknown) {
  if (await formRateLimited('svr-assessment')) return { success: false };
  const f = (rawForm && typeof rawForm === 'object' ? rawForm : {}) as Record<string, unknown>;
  const r = (rawResults && typeof rawResults === 'object' ? rawResults : {}) as Record<string, unknown>;
  const formData = {
    fullName: line(f.fullName),
    email: line(f.email),
    phone: line(f.phone, 50),
    netWorth: line(f.netWorth, 50),
    investment: line(f.investment, 50),
    education: line(f.education, 100),
    english: line(f.english, 50),
  };
  if (!formData.fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return { success: false };
  const analysisResults = { ontario: pct(r.ontario), bc: pct(r.bc), alberta: pct(r.alberta), sask: pct(r.sask) };
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    console.error("Telegram Env Variables Missing");
    return { success: false };
  }

  // Plain text (no parse_mode) so user input can never inject Telegram markup.
  const message = `🚀 New Lead Generated (SVR Assessment)
----------------------------------
👤 Name: ${formData.fullName}
📧 Email: ${formData.email}
📱 Phone: ${formData.phone}
----------------------------------
💰 Net Worth: ${formData.netWorth}
💵 Liquidity: ${formData.investment}
🎓 Education: ${formData.education}
🗣 English: ${formData.english}
----------------------------------
📊 Auto-Analysis Results:
🇨🇦 Ontario: ${analysisResults.ontario}%
🇨🇦 BC Tech: ${analysisResults.bc}%
🇨🇦 Alberta: ${analysisResults.alberta}%
🇨🇦 Sask: ${analysisResults.sask}%`;

  try {
    const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
      }),
    });
    const eventId = await reportLead({ email: formData.email, phone: formData.phone, name: formData.fullName });
    return { success: true, eventId };
  } catch (error) {
    console.error("Telegram Error:", error);
    return { success: false };
  }
}