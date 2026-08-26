'use client';

import React, { useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { clearSessionCookies } from '@/app/actions/authActions';

const INACTIVITY_LIMIT_MS = 60 * 60 * 1000; // 60 minutes

export default function InactivityProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const resetTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    
    // Do not auto-logout on the login page itself
    if (pathname === '/login') return;

    timerRef.current = setTimeout(async () => {
      // Clear cookies silently
      await clearSessionCookies();
      // Redirect silently to login
      router.replace('/login');
    }, INACTIVITY_LIMIT_MS);
  };

  useEffect(() => {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    
    resetTimer();

    events.forEach(event => {
      window.addEventListener(event, resetTimer);
    });

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      events.forEach(event => {
        window.removeEventListener(event, resetTimer);
      });
    };
  }, [pathname]);

  return <>{children}</>;
}
