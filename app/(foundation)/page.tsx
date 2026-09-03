'use client';

import React from 'react';
import FoundationHub from '@/components/foundation/FoundationHub';

export default function FoundationPage() {
  return (
    <div className="min-h-screen bg-[#0E244E] pt-24 px-4 pb-20">
      <FoundationHub isDarkMode={true} />
    </div>
  );
}
