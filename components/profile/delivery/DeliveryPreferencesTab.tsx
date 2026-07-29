'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Truck, Zap, Clock, Calendar, CheckCircle2 } from 'lucide-react';

type DeliveryPreferencesTabProps = {
  isDarkMode: boolean;
};

export default function DeliveryPreferencesTab({ isDarkMode }: DeliveryPreferencesTabProps) {
  const [selectedMode, setSelectedMode] = useState<'express' | 'standard' | 'relais'>('express');
  const [scheduledDate, setScheduledDate] = useState('2026-07-26');
  const [scheduledTime, setScheduledTime] = useState('14:00');

  const handleSavePreferences = () => {
    toast.success("Préférences de livraison enregistrées avec succès !");
  };

  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="border-b border-white/10 pb-4">
          <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <Truck size={20} /> Préférences & Modes de Livraison
          </h3>
          <p className="text-xs text-slate-400 mt-1">Choisissez comment vous souhaitez recevoir vos articles streetwear et commandes marketplace.</p>
        </div>

        {/* Sélection du mode */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div 
            onClick={() => setSelectedMode('express')}
            className={`p-5 rounded-2xl border cursor-pointer transition-all space-y-2 ${
              selectedMode === 'express' ? 'border-[#00E5FF] bg-[#00E5FF]/10 shadow-[0_0_15px_rgba(0,229,255,0.2)]' : 'border-white/10 bg-black/30'
            }`}
          >
            <div className="flex justify-between items-center">
              <Zap size={20} className="text-[#00E5FF]" />
              {selectedMode === 'express' && <CheckCircle2 size={16} className="text-[#00E5FF]" />}
            </div>
            <h4 className="text-sm font-bold">Livraison Express</h4>
            <p className="text-[11px] text-slate-300">En moins de 48h à domicile. Gratuite pour les membres Platine.</p>
          </div>

          <div 
            onClick={() => setSelectedMode('standard')}
            className={`p-5 rounded-2xl border cursor-pointer transition-all space-y-2 ${
              selectedMode === 'standard' ? 'border-[#FF7A00] bg-[#FF7A00]/10 shadow-[0_0_15px_rgba(255,122,0,0.2)]' : 'border-white/10 bg-black/30'
            }`}
          >
            <div className="flex justify-between items-center">
              <Truck size={20} className="text-[#FF7A00]" />
              {selectedMode === 'standard' && <CheckCircle2 size={16} className="text-[#FF7A00]" />}
            </div>
            <h4 className="text-sm font-bold">Livraison Standard</h4>
            <p className="text-[11px] text-slate-300">Sous 3 à 5 jours ouvrés. Économique et sécurisée.</p>
          </div>

          <div 
            onClick={() => setSelectedMode('relais')}
            className={`p-5 rounded-2xl border cursor-pointer transition-all space-y-2 ${
              selectedMode === 'relais' ? 'border-purple-400 bg-purple-500/10 shadow-[0_0_15px_rgba(168,85,247,0.2)]' : 'border-white/10 bg-black/30'
            }`}
          >
            <div className="flex justify-between items-center">
              <Clock size={20} className="text-purple-400" />
              {selectedMode === 'relais' && <CheckCircle2 size={16} className="text-purple-400" />}
            </div>
            <h4 className="text-sm font-bold">Point Relais Novakorax</h4>
            <p className="text-[11px] text-slate-300">Retirez votre colis dans notre boutique partenaire à Dakar.</p>
          </div>
        </div>

        {/* Planification de la livraison */}
        <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-4">
          <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <Calendar size={16} /> Option de Livraison Programmée (Créneau horaire)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-slate-400">Date souhaitée</label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-slate-400">Créneau horaire</label>
              <select
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none font-mono"
              >
                <option value="09:00">Matin (09:00 - 12:00)</option>
                <option value="14:00">Après-midi (14:00 - 17:00)</option>
                <option value="18:00">Soirée (18:00 - 20:00)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={handleSavePreferences}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)]"
          >
            Sauvegarder les préférences
          </button>
        </div>

      </div>

    </div>
  );
}