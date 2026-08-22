'use client';

import { useEffect } from 'react';
import { SentinelInterceptor } from '@/lib/sentinelInterceptor';

export default function SentinelGlobalListener() {
  useEffect(() => {
    SentinelInterceptor.init();
  }, []);

  return null;
}
