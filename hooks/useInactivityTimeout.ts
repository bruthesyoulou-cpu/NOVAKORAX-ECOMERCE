'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/utils/supabaseClient';
import { clearSessionCookies } from '@/app/actions/authActions';
import { toast } from 'sonner';

const HEARTBEAT_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

export function useInactivityTimeout(timeoutMinutes: number = 60) {
  const router = useRouter();
  const pathname = usePathname();
  const [showWarning, setShowWarning] = useState(false);
  
  const INACTIVITY_LIMIT_MS = timeoutMinutes * 60 * 1000;
  const WARNING_LIMIT_MS = Math.max(0, INACTIVITY_LIMIT_MS - (5 * 60 * 1000)); // T-5 minutes

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const warningTimerRef = useRef<NodeJS.Timeout | null>(null);
  const heartbeatTimerRef = useRef<NodeJS.Timeout | null>(null);

  const performHeartbeat = async () => {
    try {
      const sessionData = localStorage.getItem('novakorax_user_session');
      if (sessionData) {
        // Dans un cas réel, on passe le vrai token. Ici on simule le ping pour la DB locale.
        const { error } = await supabase.rpc('heartbeat_session', { p_session_token: 'local-session-token' });
        // Silence les erreurs pour ne pas spammer
      }
    } catch (err) {}
  };

  const handleExpire = async () => {
    setShowWarning(false);
    
    // Purge locale et cookies
    if (typeof window !== 'undefined') {
      localStorage.removeItem('novakorax_user_session');
      localStorage.removeItem('novakorax_admin_unlocked');
    }
    
    try {
      await supabase.auth.signOut();
      await clearSessionCookies();
    } catch (err) {}
    
    // Redirection avec motif
    router.replace('/login?reason=session_expired');
  };

  const resetTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    
    setShowWarning(false);

    if (pathname === '/login') return;

    warningTimerRef.current = setTimeout(() => {
      setShowWarning(true);
    }, WARNING_LIMIT_MS);

    timerRef.current = setTimeout(handleExpire, INACTIVITY_LIMIT_MS);
  };

  useEffect(() => {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    
    resetTimer();

    const handleUserActivity = () => resetTimer();

    events.forEach(event => {
      window.addEventListener(event, handleUserActivity);
    });

    // Setup Heartbeat interval
    if (pathname !== '/login') {
      performHeartbeat();
      heartbeatTimerRef.current = setInterval(performHeartbeat, HEARTBEAT_INTERVAL_MS);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
      if (heartbeatTimerRef.current) clearInterval(heartbeatTimerRef.current);
      
      events.forEach(event => {
        window.removeEventListener(event, handleUserActivity);
      });
    };
  }, [pathname, timeoutMinutes]);

  const stayConnected = () => {
    setShowWarning(false);
    resetTimer();
    performHeartbeat();
  };

  return { showWarning, stayConnected };
}
