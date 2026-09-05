'use client';

import React, { useEffect, useState } from 'react';
import { useInactivityTimeout } from '@/hooks/useInactivityTimeout';
import { supabase } from '@/utils/supabaseClient';
import { AlertTriangle, Clock } from 'lucide-react';

export default function InactivityProvider({ children }: { children: React.ReactNode }) {
  const [timeoutMinutes, setTimeoutMinutes] = useState(60); // Default to 60 for customers

  useEffect(() => {
    // Récupérer dynamiquement le timeout depuis la base de données selon le rôle avec fallback silencieux
    const fetchPolicy = async () => {
      try {
        if (typeof window === 'undefined') return;
        const sessionStr = localStorage.getItem('novakorax_user_session');
        let role = 'customer';
        if (sessionStr) {
          try {
            role = JSON.parse(sessionStr).role || 'customer';
          } catch {}
        }
        
        const fallbackTimeout = role === 'admin' ? 15 : 60;

        // Si la clé Supabase n'est pas renseignée, appliquer immédiatement le fallback sans appel réseau
        if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          setTimeoutMinutes(fallbackTimeout);
          return;
        }

        const { data, error } = await supabase
          .from('session_security_policies')
          .select('inactivity_timeout_minutes')
          .eq('role', role)
          .maybeSingle();

        if (data && !error && typeof data.inactivity_timeout_minutes === 'number') {
          setTimeoutMinutes(data.inactivity_timeout_minutes);
        } else {
          setTimeoutMinutes(fallbackTimeout);
        }
      } catch {
        // Fallback silencieux garanti
      }
    };
    fetchPolicy();
  }, []);

  const { showWarning, stayConnected } = useInactivityTimeout(timeoutMinutes);

  return (
    <>
      {children}
      
      {/* T-5 Avertissement Discret */}
      {showWarning && (
        <div className="fixed bottom-6 right-6 z-[9999] flex items-center gap-4 p-4 rounded-2xl bg-black/90 border border-amber-500/50 shadow-[0_10px_40px_rgba(245,158,11,0.3)] backdrop-blur-xl animate-slideIn">
          <div className="p-2.5 rounded-full bg-amber-500/20 text-amber-400">
            <Clock size={24} className="animate-pulse" />
          </div>
          <div>
            <h4 className="text-sm font-black text-white uppercase tracking-wide">Sécurité de session</h4>
            <p className="text-xs text-slate-300 mt-1 max-w-[250px]">
              Votre session va expirer dans moins de 5 minutes pour protéger vos données.
            </p>
          </div>
          <button 
            onClick={stayConnected}
            className="ml-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold text-xs shadow-lg hover:scale-105 transition-all cursor-pointer"
          >
            Continuer ma session
          </button>
        </div>
      )}
    </>
  );
}
