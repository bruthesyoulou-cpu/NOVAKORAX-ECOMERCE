'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Ticket, Plus, HeartHandshake, Percent, CreditCard, Truck } from 'lucide-react';

interface PromoCode {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed' | 'free_shipping';
  discount_value: number;
  min_order_amount: number;
  max_redemptions: number;
  times_redeemed: number;
  expires_at: string;
  is_active: boolean;
}

export default function PromoCodesAdmin() {
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    discount_type: 'percentage',
    discount_value: '',
    min_order_amount: '',
    max_redemptions: '',
    expires_at: ''
  });

  useEffect(() => {
    fetchPromos();
  }, []);

  const fetchPromos = async () => {
    try {
      const { data, error } = await supabase
        .from('promo_codes')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (!error && data) {
        setPromos(data as PromoCode[]);
      }
    } catch (err) {}
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: name === 'code' ? value.toUpperCase() : value 
    }));
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code || !formData.expires_at) {
      toast.error("Le code et la date d'expiration sont obligatoires.");
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        code: formData.code,
        discount_type: formData.discount_type,
        discount_value: Number(formData.discount_value) || 0,
        min_order_amount: Number(formData.min_order_amount) || 0,
        max_redemptions: Number(formData.max_redemptions) || 100,
        times_redeemed: 0,
        expires_at: formData.expires_at,
        is_active: true
      };

      const { error } = await supabase.from('promo_codes').insert(payload);
      
      if (!error) {
        toast.success(`Code promo ${payload.code} créé avec succès.`);
        setFormData({ code: '', discount_type: 'percentage', discount_value: '', min_order_amount: '', max_redemptions: '', expires_at: '' });
        fetchPromos();
      } else {
        toast.error("Erreur SQL lors de la création du code.");
      }
    } catch (err) {} finally {
      setIsLoading(false);
    }
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case 'percentage': return <Percent size={14} />;
      case 'fixed': return <CreditCard size={14} />;
      case 'free_shipping': return <Truck size={14} />;
      default: return <Ticket size={14} />;
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header & Badges */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-black/40 p-4 rounded-2xl border border-white/10">
        <div className="flex items-center gap-3 text-[#00E5FF]">
          <div className="p-3 bg-[#00E5FF]/20 rounded-xl">
            <Ticket size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase">Générateur de Codes Promo</h3>
            <p className="text-xs text-slate-400">Créez et suivez vos campagnes de réduction.</p>
          </div>
        </div>
        <div className="px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center gap-2 shadow-lg">
          <HeartHandshake size={14} className="text-amber-400" />
          <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">Don FHT 2% Préservé</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Formulaire */}
        <div className="lg:col-span-1 bg-black/30 p-5 rounded-2xl border border-white/10 space-y-4">
          <h4 className="text-sm font-bold uppercase text-white flex items-center gap-2">
            <Plus size={16} className="text-[#00E5FF]" /> Création Rapide
          </h4>
          <form onSubmit={handleCreatePromo} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">Code (Automatiquement Majuscule)</label>
              <input type="text" name="code" value={formData.code} onChange={handleChange} placeholder="Ex: WINTER26" className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-[#00E5FF]" />
            </div>
            
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">Type de remise</label>
              <select name="discount_type" value={formData.discount_type} onChange={handleChange} className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-[#00E5FF]">
                <option value="percentage">Pourcentage (%)</option>
                <option value="fixed">Montant Fixe (FCFA)</option>
                <option value="free_shipping">Livraison Gratuite</option>
              </select>
            </div>

            {formData.discount_type !== 'free_shipping' && (
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Valeur ({formData.discount_type === 'percentage' ? '%' : 'FCFA'})</label>
                <input type="number" name="discount_value" value={formData.discount_value} onChange={handleChange} placeholder="Ex: 15" className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-[#00E5FF]" />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Seuil min. (FCFA)</label>
                <input type="number" name="min_order_amount" value={formData.min_order_amount} onChange={handleChange} placeholder="Ex: 10000" className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-[#00E5FF]" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Limite d'usage</label>
                <input type="number" name="max_redemptions" value={formData.max_redemptions} onChange={handleChange} placeholder="Ex: 100" className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-[#00E5FF]" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">Date d'expiration</label>
              <input type="datetime-local" name="expires_at" value={formData.expires_at} onChange={handleChange} className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-[#00E5FF] color-scheme-dark" />
            </div>

            <button type="submit" disabled={isLoading} className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#0099FF] text-white font-black text-xs uppercase tracking-wider hover:opacity-90 disabled:opacity-50">
              {isLoading ? "Création..." : "Générer le Code"}
            </button>
          </form>
        </div>

        {/* Liste des codes */}
        <div className="lg:col-span-2 space-y-4">
          <h4 className="text-sm font-bold uppercase text-white">Codes Actifs & Suivi</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {promos.map(promo => {
              const usagePercent = Math.min(100, Math.round((promo.times_redeemed / promo.max_redemptions) * 100));
              return (
                <div key={promo.id} className="p-4 bg-black/40 border border-white/10 rounded-2xl relative overflow-hidden">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 bg-white/10 rounded flex items-center text-[#00E5FF]">
                        {getIconForType(promo.discount_type)}
                      </span>
                      <h5 className="font-black text-lg tracking-wider text-white">{promo.code}</h5>
                    </div>
                    {promo.is_active ? (
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Actif"></span>
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-red-500" title="Expiré/Inactif"></span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono mb-4">
                    {promo.discount_type === 'free_shipping' ? 'LIVRAISON OFFERTE' : `- ${promo.discount_value}${promo.discount_type === 'percentage' ? '%' : ' FCFA'}`} 
                    {' • '}Min: {promo.min_order_amount} FCFA
                  </p>
                  
                  {/* Jauge d'utilisation */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[9px] font-black uppercase text-slate-500">
                      <span>Utilisations : {promo.times_redeemed}</span>
                      <span>Max : {promo.max_redemptions}</span>
                    </div>
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#00E5FF] to-[#FF7A00]" style={{ width: `${usagePercent}%` }}></div>
                    </div>
                  </div>
                </div>
              );
            })}
            {promos.length === 0 && (
              <div className="col-span-full p-8 text-center border border-dashed border-white/20 rounded-2xl text-slate-500 text-sm">
                Aucun code promo créé pour le moment.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
