'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Crown, Rocket, Radio, Glasses, Clock, CheckCircle2, ShieldCheck, Heart, RefreshCcw, Plus, Loader2 } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type OfficialDrop = {
  id: string;
  title: string;
  launch_status: 'upcoming' | 'live' | 'finished';
  launch_time: string;
  quota_total: number;
  fht_donation_percentage: number;
  created_at: string;
};

type OfficialProduct = {
  id: string;
  name: string;
  is_active: boolean;
  nfc_status: 'encoded' | 'pending';
  model_3d_url: string | null;
  stock: number;
};

export default function OfficialStoreAdminManager({ isDarkMode }: { isDarkMode: boolean }) {
  const [drops, setDrops] = useState<OfficialDrop[]>([]);
  const [products, setProducts] = useState<OfficialProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Form states
  const [newDropTitle, setNewDropTitle] = useState('');
  const [newDropQuota, setNewDropQuota] = useState('');
  const [newDropDate, setNewDropDate] = useState('');

  useEffect(() => {
    const getSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) setCurrentUser(session.user);
      } catch (err) {}
    };
    getSession();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Drops
      const { data: dropsData, error: dropsError } = await supabase
        .from('official_store_drops')
        .select('*')
        .order('created_at', { ascending: false });

      if (!dropsError && dropsData) {
        setDrops(dropsData);
      } else {
        setDrops([]);
      }

      // 2. Fetch Official Products
      const { data: prodsData, error: prodsError } = await supabase
        .from('products')
        .select('*')
        .eq('is_official_brand_item', true)
        .order('created_at', { ascending: false });

      if (!prodsError && prodsData) {
        setProducts(prodsData);
      } else {
        setProducts([]);
      }
    } catch (err) {
      setDrops([]);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // 📡 CDC WebSockets Realtime
    const channel = supabase
      .channel(`admin:official-store-${Math.random()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'official_store_drops' }, () => {
        toast.info("👑 Télémétrie : Mise à jour des drops officiels détectée !");
        fetchData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, (payload) => {
        if (payload.new && (payload.new as any).is_official_brand_item) {
          fetchData();
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleLaunchDrop = async (dropId: string) => {
    if (!currentUser) {
      toast.error("Non autorisé.");
      return;
    }

    setActionLoading(true);
    try {
      const { error } = await supabase.rpc('launch_official_drop_broadcast', {
        p_drop_id: dropId,
        p_admin_id: currentUser.id
      });

      if (!error) {
        toast.success("🚀 ONDE DE CHOC : Drop lancé en direct ! Les clients voient les articles immédiatement.");
        fetchData();
      } else {
        toast.error("Échec du lancement RPC.");
      }
    } catch (err) {
      toast.error("Erreur réseau RPC.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateDrop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDropTitle || !newDropQuota || !newDropDate) return;

    try {
      const { error } = await supabase.from('official_store_drops').insert([{
        title: newDropTitle,
        quota_total: parseInt(newDropQuota),
        launch_time: new Date(newDropDate).toISOString(),
        fht_donation_percentage: 2,
        launch_status: 'upcoming'
      }]);

      if (!error) {
        toast.success("✅ Drop programmé avec succès.");
        setNewDropTitle('');
        setNewDropQuota('');
        setNewDropDate('');
        fetchData();
      } else {
        toast.error("Erreur lors de la programmation.");
      }
    } catch (err) {}
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-indigo-500/25 text-[#00E5FF] border border-[#00E5FF]/30 shadow-[0_0_15px_rgba(0,229,255,0.2)]">
            <Crown size={28} className="fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Boutique Officielle Novakorax</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/20 text-[#00E5FF] uppercase border border-[#00E5FF]/30">
                Temps Réel CDC 📡
              </span>
            </div>
            <p className="text-xs text-slate-400">Programmation des Drops VIP, encodage NFC et contrôle de la Cabine 3D.</p>
          </div>
        </div>

        <button 
          onClick={fetchData}
          className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-sm flex items-center gap-2 transition-all"
        >
          <RefreshCcw size={16} className={loading ? "animate-spin" : ""} />
          Actualiser
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Colonne 1 : Drops VIP */}
        <div className="space-y-6">
          <h4 className="font-bold flex items-center gap-2 text-[#00E5FF]"><Rocket size={18} /> PROGRAMMATION DROPS VIP</h4>
          
          <form onSubmit={handleCreateDrop} className="p-4 bg-black/40 rounded-2xl border border-white/10 space-y-4">
            <div className="space-y-3">
               <input 
                 type="text" 
                 placeholder="Titre du Drop (ex: Capsule Inaugurale #01)" 
                 value={newDropTitle}
                 onChange={(e) => setNewDropTitle(e.target.value)}
                 className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#00E5FF]/50"
               />
               <div className="flex gap-3">
                 <input 
                   type="number" 
                   placeholder="Quota pièces" 
                   value={newDropQuota}
                   onChange={(e) => setNewDropQuota(e.target.value)}
                   className="w-1/3 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#00E5FF]/50"
                 />
                 <input 
                   type="datetime-local" 
                   value={newDropDate}
                   onChange={(e) => setNewDropDate(e.target.value)}
                   className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#00E5FF]/50"
                 />
               </div>
            </div>
            <button type="submit" className="w-full py-2 bg-[#00E5FF]/20 text-[#00E5FF] rounded-xl text-sm font-bold hover:bg-[#00E5FF]/30 transition-all flex justify-center items-center gap-2">
              <Plus size={16} /> PROGRAMMER LE DROP
            </button>
          </form>

          <div className="space-y-4">
            {loading ? (
               <div className="text-center p-8 text-slate-400 animate-pulse font-mono">Chargement des drops...</div>
            ) : drops.length === 0 ? (
               <div className="text-center p-8 text-slate-400 border border-white/5 rounded-2xl bg-black/20">Aucun drop programmé.</div>
            ) : (
              drops.map(drop => (
                <div key={drop.id} className="p-5 rounded-2xl bg-gradient-to-r from-black/60 to-indigo-900/20 border border-white/10 hover:border-[#00E5FF]/30 transition-all space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="font-bold text-white text-lg">{drop.title}</h5>
                      <span className="text-xs text-slate-400">Série limitée {drop.quota_total} exemplaires</span>
                    </div>
                    {drop.launch_status === 'live' ? (
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 animate-pulse">
                        🟢 EN DIRECT SUR LE MARKET
                      </span>
                    ) : drop.launch_status === 'finished' ? (
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-500/20 text-slate-400 border border-slate-500/30">
                        TERMINÉ
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                        <Clock size={12} /> EN ATTENTE
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-xs font-bold">
                    <span className="flex items-center gap-1 text-pink-400"><Heart size={14} /> {drop.fht_donation_percentage}% FHT</span>
                    <span className="text-slate-400">{new Date(drop.launch_time).toLocaleString()}</span>
                  </div>

                  {drop.launch_status === 'upcoming' && (
                    <button 
                      onClick={() => handleLaunchDrop(drop.id)}
                      disabled={actionLoading}
                      className="w-full py-3 mt-2 bg-gradient-to-r from-emerald-500 to-[#00E5FF] text-slate-950 font-black rounded-xl hover:opacity-90 transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)] flex justify-center items-center gap-2"
                    >
                      {actionLoading ? <Loader2 size={18} className="animate-spin" /> : <Rocket size={18} />}
                      🚀 LANCER LE DROP EN DIRECT
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Colonne 2 : Articles, NFC & 3D */}
        <div className="space-y-6">
          <h4 className="font-bold flex items-center gap-2 text-indigo-400"><Glasses size={18} /> PUCES NFC & CABINE 3D</h4>
          
          <div className="space-y-4">
            {loading ? (
               <div className="text-center p-8 text-slate-400 animate-pulse font-mono">Chargement des articles...</div>
            ) : products.length === 0 ? (
               <div className="text-center p-8 text-slate-400 border border-white/5 rounded-2xl bg-black/20">Aucun article officiel.</div>
            ) : (
              products.map(prod => (
                <div key={prod.id} className="p-4 bg-black/40 rounded-2xl border border-white/10 flex items-center justify-between">
                  <div className="space-y-1">
                    <h5 className="font-bold text-sm text-white">{prod.name}</h5>
                    <div className="flex items-center gap-3 text-xs">
                      {prod.nfc_status === 'encoded' ? (
                        <span className="flex items-center gap-1 text-emerald-400"><Radio size={12} /> Puce Encryptée</span>
                      ) : (
                        <span className="flex items-center gap-1 text-amber-400"><Radio size={12} /> Encodage requis</span>
                      )}
                      
                      {prod.model_3d_url ? (
                        <span className="flex items-center gap-1 text-[#00E5FF]"><Glasses size={12} /> Prêt AR/3D</span>
                      ) : (
                        <span className="flex items-center gap-1 text-slate-500"><Glasses size={12} /> Pas de modèle 3D</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <span className="text-sm font-black font-mono">{prod.stock}</span>
                    <span className="block text-[10px] text-slate-400 uppercase">Stock</span>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-4 bg-indigo-500/10 rounded-2xl border border-indigo-500/20 text-xs text-indigo-300">
            <h5 className="font-bold mb-2 flex items-center gap-2"><ShieldCheck size={14} /> Sécurité NFC Novakorax</h5>
            <p>Les articles scellés avec une puce NFC émettent un hash unique stocké sur le ledger FHT, garantissant l'authenticité absolue du Drop auprès des acheteurs.</p>
          </div>
        </div>

      </div>
    </div>
  );
}