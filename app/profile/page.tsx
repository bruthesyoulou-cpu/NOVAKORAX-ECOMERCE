'use client';

import React, { useState } from 'react';
import ProfileHub from '@/components/ProfileHub';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const router = useRouter();
  const [isDarkMode] = useState(true);

  return (
    <main className="min-h-screen bg-[#090D16] text-white">
      <ProfileHub 
        isDarkMode={isDarkMode} 
        onBack={() => router.push('/')} 
      />
    </main>
  );
}
