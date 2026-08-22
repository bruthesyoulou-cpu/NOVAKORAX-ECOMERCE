'use client';

import React, { useState } from 'react';
import { Menu, X, ShieldAlert, CheckCircle2, UserCheck, Truck, Navigation, Award, LogOut } from 'lucide-react';
import { useAuthSignOut } from '@/hooks/useAuthSignOut';

type DeliverySidebarProps = {
  currentStep: string;
  onNavigate: (step: string) => void;
  isIdVerified: boolean;
};

export default function DeliverySidebar({ currentStep, onNavigate, isIdVerified }: DeliverySidebarProps) {
  const { handleSignOut } = useAuthSignOut();
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => setIsOpen(!isOpen);

  return (
    <>
      {/* Bouton Menu Mobile / Burger flottant */}
      <div className="fixed top-4 left-4 z-50 lg:hidden">
        <button
          onClick={toggleSidebar}
          className="p-3 rounded-2xl bg-[#0A1F44] border border-cyan-500/40 text-cyan-400 shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:bg-cyan-500/20 transition-all cursor-pointer"
          title="Ouvrir le menu"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Overlay sombre sur mobile quand la sidebar est ouverte */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden animate-fadeIn"
        />
      )}

      {/* Barre latérale dépliante et responsive */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-40 w-72 bg-[#050D1A] border-r border-cyan-500/20 p-6 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="space-y-6">
          {/* En-tête de la Sidebar */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                <Truck size={22} />
              </div>
              <div>
                <h2 className="text-xs font-black uppercase tracking-wider text-white">Novakorax Delivery</h2>
                <p className="text-[10px] text-cyan-400 font-mono">Espace Livreur Pro 🟢</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
              <X size={18} />
            </button>
          </div>

          {/* Guide des étapes (Le fil conducteur du livreur) */}
          <div className="space-y-3">
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Guide de démarrage</p>
            
            {/* Étape 1 : Inscription / Profil */}
            <button
              onClick={() => { onNavigate('register'); setIsOpen(false); }}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 transition-all cursor-pointer group"
            >
              <span className="flex items-center gap-2.5 font-medium">
                <UserCheck size={16} className="text-cyan-400" /> 1. Mon Compte & Profil
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono">Actif</span>
            </button>

            {/* Étape 2 : Vérification d'ID (Avec notification si non fait) */}
            <button
              onClick={() => { onNavigate('id_verification'); setIsOpen(false); }}
              className={`w-full flex items-center justify-between p-3 rounded-xl border text-xs transition-all cursor-pointer ${
                isIdVerified
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-500/10 border-amber-500/40 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.15)] animate-pulse'
              }`}
            >
              <span className="flex items-center gap-2.5 font-medium">
                <ShieldAlert size={16} className={isIdVerified ? 'text-emerald-400' : 'text-amber-400'} /> 
                2. Enregistrement ID
              </span>
              {isIdVerified ? (
                <CheckCircle2 size={16} className="text-emerald-400" />
              ) : (
                <span className="text-[9px] px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-black tracking-wider">
                  ACTION REQUISE 🔔
                </span>
              )}
            </button>

            {/* Étape 3 : Tableau de bord livraisons */}
            <button
              onClick={() => { onNavigate('dashboard'); setIsOpen(false); }}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 transition-all cursor-pointer"
            >
              <span className="flex items-center gap-2.5 font-medium">
                <Navigation size={16} className="text-cyan-400" /> 3. Tournée & Commandes
              </span>
            </button>
          </div>
        </div>

        {/* Pied de sidebar */}
        <div className="pt-4 border-t border-white/10 space-y-3">
          <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 space-y-1">
            <span className="text-[10px] text-cyan-400 font-mono font-bold block">💡 Guide Terrain</span>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Scannez votre CNI ou passeport pour valider votre accès auprès de la Card 22 Admin.
            </p>
          </div>

          <button
            onClick={() => { setIsOpen(false); handleSignOut(); }}
            className="w-full py-2.5 px-4 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-bold hover:bg-red-500/30 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <LogOut size={14} /> Déconnexion
          </button>
        </div>
      </aside>
    </>
  );
}