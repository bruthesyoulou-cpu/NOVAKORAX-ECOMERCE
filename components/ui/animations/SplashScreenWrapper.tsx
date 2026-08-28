'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import AppSplashScreen from './AppSplashScreen';

export default function SplashScreenWrapper() {
  const pathname = usePathname();
  const [showSplash, setShowSplash] = useState(false);
  const [splashType, setSplashType] = useState<'boot' | 'login' | 'logout' | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hasBooted = sessionStorage.getItem('novakorax_boot_done');
      const showLogin = sessionStorage.getItem('novakorax_show_login_splash');
      const showLogout = sessionStorage.getItem('novakorax_show_logout_splash');

      if (!hasBooted) {
        setSplashType('boot');
        setShowSplash(true);
      } else if (showLogin === 'true') {
        setSplashType('login');
        setShowSplash(true);
      } else if (showLogout === 'true') {
        setSplashType('logout');
        setShowSplash(true);
      }
    }
  }, [pathname]);

  const handleComplete = () => {
    if (typeof window !== 'undefined') {
      if (splashType === 'boot') {
        sessionStorage.setItem('novakorax_boot_done', 'true');
      } else if (splashType === 'login') {
        sessionStorage.removeItem('novakorax_show_login_splash');
      } else if (splashType === 'logout') {
        sessionStorage.removeItem('novakorax_show_logout_splash');
      }
    }
    setShowSplash(false);
    setSplashType(null);
  };

  if (!showSplash) return null;

  return <AppSplashScreen onComplete={handleComplete} />;
}
