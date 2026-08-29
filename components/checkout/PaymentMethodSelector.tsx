'use client';

import React from 'react';
import { CreditCard, CheckCircle2, ShieldCheck, Lock } from 'lucide-react';
import { WaveLogo, OrangeMoneyLogo, FreeMoneyLogo } from '@/components/ui/icons/PaymentLogos';

export type PaymentMethod = 'wave' | 'orange_money' | 'free_money' | 'card';

type PaymentMethodSelectorProps = {
  selectedMethod: PaymentMethod;
  onSelectMethod: (method: PaymentMethod) => void;
  isDarkMode?: boolean;
};

export default function PaymentMethodSelector({
  selectedMethod,
  onSelectMethod,
  isDarkMode = true
}: PaymentMethodSelectorProps) {
  const methods = [
    {
      id: 'wave' as PaymentMethod,
      name: 'Wave Sénégal / CI',
      subtitle: 'Paiement instantané sans frais',
      logo: <WaveLogo className="w-8 h-8 shrink-0 shadow-md" />,
      accentColor: 'border-[#1DA1F2] bg-[#1DA1F2]/10 text-[#1DA1F2] shadow-[0_0_15px_rgba(29,161,242,0.25)]',
      hoverColor: 'hover:border-[#1DA1F2]/60'
    },
    {
      id: 'orange_money' as PaymentMethod,
      name: 'Orange Money',
      subtitle: 'Paiement direct avec code USSD',
      logo: <OrangeMoneyLogo className="w-8 h-8 shrink-0 shadow-md" />,
      accentColor: 'border-[#FF7900] bg-[#FF7900]/10 text-[#FF7900] shadow-[0_0_15px_rgba(255,121,0,0.25)]',
      hoverColor: 'hover:border-[#FF7900]/60'
    },
    {
      id: 'free_money' as PaymentMethod,
      name: 'Free Money',
      subtitle: 'Portefeuille numérique Free',
      logo: <FreeMoneyLogo className="w-8 h-8 shrink-0 shadow-md" />,
      accentColor: 'border-[#E2001A] bg-[#E2001A]/10 text-[#E2001A] shadow-[0_0_15px_rgba(226,0,26,0.25)]',
      hoverColor: 'hover:border-[#E2001A]/60'
    },
    {
      id: 'card' as PaymentMethod,
      name: 'Carte Visa / Mastercard',
      subtitle: 'Paiement bancaire international',
      logo: <CreditCard className="w-7 h-7 text-purple-400 shrink-0" />,
      accentColor: 'border-purple-500 bg-purple-500/10 text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.25)]',
      hoverColor: 'hover:border-purple-500/60'
    }
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <ShieldCheck size={16} className="text-[#00E5FF]" /> Choisir le Moyen de Paiement Sécurisé
        </label>
        <span className="text-[10px] font-mono text-cyan-300 bg-cyan-500/20 px-2.5 py-0.5 rounded-full border border-cyan-500/30 flex items-center gap-1">
          <Lock size={10} /> Chiffrement SSL 256-bit
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {methods.map((m) => {
          const isSelected = selectedMethod === m.id;

          return (
            <div
              key={m.id}
              onClick={() => onSelectMethod(m.id)}
              className={`p-4 rounded-2xl border backdrop-blur-xl transition-all duration-300 cursor-pointer flex items-center justify-between gap-3 relative overflow-hidden group ${
                isSelected 
                  ? `${m.accentColor} font-bold` 
                  : isDarkMode
                  ? `bg-black/40 border-white/10 text-slate-300 ${m.hoverColor} hover:bg-black/60`
                  : `bg-white border-slate-200 text-slate-800 ${m.hoverColor} hover:bg-slate-50`
              }`}
            >
              <div className="flex items-center gap-3.5">
                {m.logo}
                <div className="space-y-0.5">
                  <h5 className="text-xs font-black text-white group-hover:text-cyan-300 transition-colors">{m.name}</h5>
                  <p className="text-[10px] font-mono text-slate-400">{m.subtitle}</p>
                </div>
              </div>

              {isSelected && (
                <div className="p-1 rounded-full bg-white/20 shrink-0">
                  <CheckCircle2 size={16} className="text-white fill-current" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
