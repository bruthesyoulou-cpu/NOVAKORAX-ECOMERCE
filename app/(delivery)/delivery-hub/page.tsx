'use client';

import { useState, useEffect } from 'react';
import DeliveryAppHub from '@/components/delivery/DeliveryAppHub';
import { ShieldCheck } from 'lucide-react';

export default function DeliveryHubPage() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <main className="min-h-screen bg-[#030712] text-white p-4 flex items-center justify-center">
        <div className="text-xs font-mono text-[#00E5FF] animate-pulse uppercase tracking-wider">
          Initialisation du Hub Logistique Novakorax...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#030712] text-slate-100 antialiased flex flex-col items-center">
      <div className="w-full max-w-md sm:max-w-xl lg:max-w-6xl px-3 sm:px-6 py-4 sm:py-8 space-y-5 my-auto">
        
        {/* En-tête du Hub */}
        <header className="text-center space-y-2 pb-2 border-b border-white/10 flex flex-col items-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30 text-[10px] font-mono font-bold uppercase tracking-wider">
            <ShieldCheck size={13} /> Espace Logistique Terrain • Novakorax Delivery Hub
          </div>
        </header>

        {/* Composant principal */}
        <div className="w-full">
          <DeliveryAppHub isDarkMode={true} />
        </div>

        {/* Pied de page */}
        <footer className="text-center pt-4 pb-2 border-t border-white/5">
          <p className="text-[10px] font-mono text-slate-500">
            Novakorax Engine v5.1 • Traçabilité & Blockchain FHT 🟢
          </p>
        </footer>

      </div>
    </main>
  );
}
