'use server'

import { reportLead } from '@/lib/openaiAds';
import { checkUpload, formRateLimited } from '@/lib/forms/guard';

export async function submitStartupRecoveryForm(formData: FormData) {
    if (await formRateLimited('startup-recovery', 3)) {
        return { success: false, message: "Too many requests. Please try again in a few minutes." };
    }
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || !chatId) {
        console.error("Telegram Env Variables Missing");
        return { success: false, message: "Server configuration error" };
    }

    const rawData = {
        fullName: formData.get('fullName'),
        teamName: formData.get('teamName'),
        phoneNumber: formData.get('phoneNumber'),
        email: formData.get('email'),
        isOurClient: formData.get('isOurClient'),
        otherProviderDesc: formData.get('otherProviderDesc'),
        designatedOrg: formData.get('designatedOrg'),
        prSubmitDate: formData.get('prSubmitDate'),
        wpSubmitDate: formData.get('wpSubmitDate'),
        wpRejectionDate: formData.get('wpRejectionDate'),
        hasOfficerNotes: formData.get('hasOfficerNotes'),
        officerNotesDesc: formData.get('officerNotesDesc'),
        file: formData.get('file') as File | null,
    }

    // Construct message
    let message = `
🚨 **New Startup Recovery Request**
----------------------------------
👤 **Name:** ${rawData.fullName}
🏢 **Team:** ${rawData.teamName}
📞 **Phone:** ${rawData.phoneNumber}
📧 **Email:** ${rawData.email}
----------------------------------
🤝 **Client Status:** ${rawData.isOurClient === 'yes' ? 'Existing Client' : 'New Lead'}
`;

    if (rawData.isOurClient === 'no') {
        message += `⚠️ **Provider Issue:** ${rawData.otherProviderDesc}\n`;
    }

    message += `
🏛 **Designated Org:** ${rawData.designatedOrg}
📅 **WP Submit:** ${rawData.wpSubmitDate || 'N/A'}
📅 **PR Submit:** ${rawData.prSubmitDate || 'N/A'}
`;

    if (rawData.wpRejectionDate) {
        message += `❌ **Rejection Date:** ${rawData.wpRejectionDate}\n`;
    }

    message += `----------------------------------
📝 **Officer Notes:** ${rawData.hasOfficerNotes === 'yes' ? 'Available' : 'Not Available'}
`;

    if (rawData.officerNotesDesc) {
        message += `💬 **Notes:** ${rawData.officerNotesDesc}\n`;
    }

    try {
        // 1. Send Text Message
        const textUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
        const textRes = await fetch(textUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text: message,
                // parse_mode: 'Markdown', // Removed to avoid errors with special characters in user input
            }),
        });

        if (!textRes.ok) {
            const errorText = await textRes.text();
            console.error("Telegram Text Error:", errorText);
            throw new Error('Failed to send text message');
        }

        // 2. Send File (if exists)
        // Check if file is actually a file and has size
        if (rawData.file && rawData.file instanceof File && rawData.file.size > 0) {
            // Only a real PDF/JPEG/PNG of at most 5 MB is forwarded to the
            // team's chat; anything else could be malware aimed at our devices.
            const upload = await checkUpload(rawData.file);
            if (!upload.ok) {
                return { success: false, message: upload.reason === 'size' ? "File is larger than 5 MB." : "Only PDF, JPG or PNG files are accepted." };
            }
            const fileFormData = new FormData();
            fileFormData.append('chat_id', chatId!);
            fileFormData.append('document', rawData.file);
            fileFormData.append('caption', `📂 Officer notes from the public form (${upload.kind}, unverified) for ${String(rawData.teamName ?? '').slice(0, 100)}`);

            const fileUrl = `https://api.telegram.org/bot${botToken}/sendDocument`;
            const fileRes = await fetch(fileUrl, {
                method: 'POST',
                body: fileFormData,
            });

            if (!fileRes.ok) {
                const errorText = await fileRes.text();
                console.error("Telegram File Error:", errorText);
                throw new Error('Failed to send document');
            }
        }

        return {
            success: true,
            eventId: await reportLead({
                email: String(rawData.email ?? ''),
                phone: String(rawData.phoneNumber ?? ''),
                name: String(rawData.fullName ?? ''),
            }),
        };
    } catch (error) {
        console.error("Telegram Error:", error);
        return { success: false, message: "Failed to send to Telegram" };
    }
}
