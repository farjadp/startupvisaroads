'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAdmin, UnauthorizedError } from '@/lib/admin-guard';
import { ALLOWED_SETTING_KEYS, SENSITIVE_KEYS } from '@/lib/admin/setting-keys';


export async function saveSettings(formData: FormData) {
  try {
    await requireAdmin();
    for (const key of ALLOWED_SETTING_KEYS) {
      const value = formData.get(key) as string;

      // Handle sensitive fields: if they are empty or sent as placeholder, do not overwrite existing values
      if (SENSITIVE_KEYS.includes(key)) {
        if (!value || value === '●●●●●●●●●●●●●●●●') {
          continue; // skip updating this sensitive key
        }
      }

      if (value !== null && value !== undefined) {
        await prisma.setting.upsert({
          where: { key },
          update: { value: value.trim() },
          create: { key, value: value.trim() },
        });
      }
    }

    revalidatePath('/en/admin/settings');
    revalidatePath('/fa/admin/settings');
    return { success: true };
  } catch (error: any) {
    if (error instanceof UnauthorizedError) return { success: false, error: 'Unauthorized' };
    console.error('Error saving settings:', error);
    return { success: false, error: error.message };
  }
}
