'use client';

import AdminSettingsTab from './tabs/AdminSettingsTab';

export default function SystemSettings({ isDarkMode }: { isDarkMode: boolean }) {
  return <AdminSettingsTab isDarkMode={isDarkMode} />;
}