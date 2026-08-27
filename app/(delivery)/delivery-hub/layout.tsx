'use client';

import React from 'react';
import { Toaster } from 'sonner';

export default function DeliveryHubLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 antialiased selection:bg-[#00E5FF] selection:text-slate-950">
      {children}
      <Toaster position="top-center" richColors />
    </div>
  );
}
