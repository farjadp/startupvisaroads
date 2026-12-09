import React from 'react';
import SettingsForm from '@/components/admin/SettingsForm';
import BackupSettings from '@/components/admin/BackupSettings';
import prisma from '@/lib/prisma';
import { ALLOWED_SETTING_KEYS, settingsForBrowser } from '@/lib/admin/setting-keys';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  // Only the keys the form edits, and secrets only as "set". Every Setting
  // row used to go to the browser as a prop, tokens included.
  const settingsDict = settingsForBrowser(await prisma.setting.findMany({ where: { key: { in: ALLOWED_SETTING_KEYS } } }));

  return (
    <div className="space-y-10">
      <div>
        <div className="mb-8">
          <h1 className="font-serif text-4xl mb-2 text-[#1a1a1a]">Social Media Settings</h1>
          <p className="font-sans text-[#1a1a1a]/60">Manage API keys and integration credentials for automatic social publishing.</p>
        </div>

        <SettingsForm initialSettings={settingsDict} />
      </div>

      <BackupSettings />
    </div>
  );
}
