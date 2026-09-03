'use client';

import ReleasesManager from './ReleasesManager';

export default function AppUpdates({ isDarkMode }: { isDarkMode: boolean }) {
  return <ReleasesManager isDarkMode={isDarkMode} />;
}