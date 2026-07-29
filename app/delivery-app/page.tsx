'use client';

import { useState, useEffect } from 'react';
import DeliveryAppHub from '@/components/delivery/DeliveryAppHub';
import { ShieldCheck } from 'lucide-react';

export default function IndependentDeliveryPage() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Empêche le décalage d'hydratation entre le serveur et le client
  if (!isMounted) {
    return (
      <main className="min-h-screen bg-[#030712] text-white p-4 flex items-center justify-center">
        <div className="text-xs font-mono text-[#00E5FF] animate-pulse uppercase tracking-wider">
          Chargement de Novakorax Delivery...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#030712] text-slate-100 antialiased flex flex-col items-center">
      {/* Conteneur principal priorisant l'affichage mobile tout en restant responsive sur tablette et desktop */}
      <div className="w-full max-w-md sm:max-w-xl lg:max-w-2xl px-3 sm:px-6 py-4 sm:py-8 space-y-5 my-auto">
        
        {/* En-tête mobile-first optimisé pour le terrain */}
        <header className="text-center space-y-2 pb-2 border-b border-white/10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30 text-[10px] font-mono font-bold uppercase tracking-wider">
            <ShieldCheck size={13} /> App Terrain • Mode Mobile Prioritaire
          </div>
          <h1 className="text-lg sm:text-2xl font-black uppercase tracking-wider text-white">Novakorax Delivery</h1>
          <p className="text-[11px] sm:text-xs text-slate-400">Biométrie, signature tactile, photo et traçabilité FHT</p>
        </header>

        {/* Cœur de l'application livreur sécurisée */}
        <div className="w-full">
          <DeliveryAppHub isDarkMode={true} />
        </div>

        {/* Pied de page mobile */}
        <footer className="text-center pt-4 pb-2 border-t border-white/5">
          <p className="text-[10px] font-mono text-slate-500">
            Novakorax Engine v4.8 • Sécurisé par Blockchain FHT 🟢
          </p>
        </footer>

      </div>
    </main>
  );
}