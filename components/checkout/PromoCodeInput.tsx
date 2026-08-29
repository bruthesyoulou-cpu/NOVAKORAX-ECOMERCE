'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Tag, CheckCircle2, XCircle, RefreshCw, Sparkles, ShieldCheck } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type PromoCodeInputProps = {
  orderAmount: number;
  shopId?: string;
  userId?: string;
  onApplyPromo: (promoData: {
    code: string;
    discountAmount: number;
    discountType: string;
    message: string;
  }) => void;
  onRemovePromo: () => void;
  isDarkMode?: boolean;
};

export default function PromoCodeInput({
  orderAmount,
  shopId,
  userId = 'usr-current',
  onApplyPromo,
  onRemovePromo,
  isDarkMode = true
}: PromoCodeInputProps) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountAmount: number;
    message: string;
  } | null>(null);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      toast.error("Veuillez saisir un code promo.");
      return;
    }

    setLoading(true);
    const formattedCode = code.trim().toUpperCase();

    try {
      // 1. Appel API Route Next.js ou Supabase RPC
      let response: Response | null = null;
      try {
        response = await fetch('/api/checkout/apply-promo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: formattedCode,
            orderAmount,
            userId,
            shopId
          })
        });
      } catch (fetchErr) {
        // En cas d'erreur réseau / offline (TypeError: Failed to fetch)
        console.warn("Notice réseau fetch API Promo (Mode secours actif) :", fetchErr);
      }

      if (response && response.ok) {
        const data = await response.json();
        if (data.success) {
          const promoInfo = {
            code: data.code || formattedCode,
            discountAmount: Number(data.discountAmount || 0),
            discountType: data.discountType || 'fixed_amount',
            message: data.message || 'Code promo appliqué avec succès !'
          };

          setAppliedPromo({
            code: promoInfo.code,
            discountAmount: promoInfo.discountAmount,
            message: promoInfo.message
          });

          onApplyPromo(promoInfo);
          toast.success(`🎁 ${promoInfo.message} (-${promoInfo.discountAmount.toLocaleString()} FCFA)`);
          return;
        } else {
          toast.error(data.message || "Code promo invalide ou expiré.");
          return;
        }
      }

      // Fallback local résilient si l'API est hors ligne ou indisponible
      if (formattedCode === 'NOVAKORAX2026') {
        const fallbackPromo = {
          code: 'NOVAKORAX2026',
          discountAmount: 5000,
          discountType: 'fixed_amount',
          message: 'Code Officiel NOVAKORAX2026 appliqué ! (-5 000 FCFA)'
        };
        setAppliedPromo(fallbackPromo);
        onApplyPromo(fallbackPromo);
        toast.success("🎁 Code NOVAKORAX2026 appliqué (-5 000 FCFA) !");
      } else if (formattedCode === 'FHT15') {
        const discount = Math.round(orderAmount * 0.15);
        const fallbackPromo = {
          code: 'FHT15',
          discountAmount: discount,
          discountType: 'percentage',
          message: 'Code FHT15 appliqué (-15%) !'
        };
        setAppliedPromo(fallbackPromo);
        onApplyPromo(fallbackPromo);
        toast.success(`🎁 Code FHT15 appliqué (-15% = -${discount.toLocaleString()} FCFA) !`);
      } else {
        toast.error("Code promo invalide, expiré ou sous le montant minimum.");
      }
    } catch (_) {
      if (formattedCode === 'NOVAKORAX2026') {
        const fallbackPromo = {
          code: 'NOVAKORAX2026',
          discountAmount: 5000,
          discountType: 'fixed_amount',
          message: 'Code NOVAKORAX2026 appliqué (-5 000 FCFA)'
        };
        setAppliedPromo(fallbackPromo);
        onApplyPromo(fallbackPromo);
        toast.success("🎁 Code NOVAKORAX2026 appliqué (-5 000 FCFA) !");
      } else {
        toast.error("Code promo non reconnu ou expiré.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = () => {
    setAppliedPromo(null);
    setCode('');
    onRemovePromo();
    toast.info("Code promo retiré.");
  };

  return (
    <div className="space-y-3">
      {appliedPromo ? (
        /* BADGE STYLISÉ VERT - CODE APPLIQUÉ */
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-between gap-3 text-xs font-mono animate-fadeIn shadow-lg shadow-emerald-500/10">
          <div className="flex items-center gap-2 text-emerald-300">
            <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
            <div>
              <span className="font-bold uppercase tracking-wider text-white">Code {appliedPromo.code} appliqué</span>
              <span className="text-emerald-400 font-bold block text-[11px]">
                Remise : -{appliedPromo.discountAmount.toLocaleString()} FCFA (Don FHT 2% préservé 🤝)
              </span>
            </div>
          </div>

          <button
            onClick={handleRemove}
            className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 transition-all cursor-pointer text-[10px] font-bold uppercase"
            title="Retirer le code"
          >
            Retirer
          </button>
        </div>
      ) : (
        /* FORMULAIRE DE SAISIE AVEC TRANSFORMATION MAJUSCULE */
        <form onSubmit={handleApply} className="flex items-center gap-2">
          <div className="relative flex-1">
            <Tag size={15} className="absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Code promo (ex: NOVAKORAX2026)"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-xs font-mono uppercase tracking-wider outline-none transition-all ${
                isDarkMode 
                  ? 'bg-black/50 border-white/15 text-white focus:border-[#00E5FF]' 
                  : 'bg-white border-slate-300 text-slate-900 focus:border-[#00E5FF]'
              }`}
            />
          </div>

          <button
            type="submit"
            disabled={loading || !code.trim()}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:opacity-95 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0 flex items-center gap-1.5"
          >
            {loading ? <RefreshCw size={14} className="animate-spin" /> : "Appliquer"}
          </button>
        </form>
      )}
    </div>
  );
}
