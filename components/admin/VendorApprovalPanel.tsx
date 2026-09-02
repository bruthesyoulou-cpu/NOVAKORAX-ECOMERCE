'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { ShieldCheck, CheckCircle2, XCircle, Eye, FileText, BrainCircuit, Store, MapPin, X, Clock } from 'lucide-react';

export interface VendorShopApplication {
  id: string;
  user_id: string;
  name: string;
  logo_url: string | null;
  pickup_address: string;
  subscription_plan: 'Basic 10k' | 'Pro 25k' | 'Collector 50k';
  status: 'pending' | 'active' | 'rejected';
  kyc_document_path: string | null;
  ai_score_percent: number;
  ai_summary: string;
  created_at: string;
}

interface ViewerState {
  isOpen: boolean;
  url: string | null;
  type: 'image' | 'pdf';
}

interface RejectModalState {
  isOpen: boolean;
  shopId: string | null;
  reason: string;
}

export default function VendorApprovalPanel() {
  const [shops, setShops] = useState<VendorShopApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  
  const [viewer, setViewer] = useState<ViewerState>({ isOpen: false, url: null, type: 'image' });
  const [rejectModal, setRejectModal] = useState<RejectModalState>({ isOpen: false, shopId: null, reason: '' });

  const fetchPendingShops = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('vendor_shops')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: true });

      if (!error && data) {
        setShops(data as VendorShopApplication[]);
      }
    } catch (err: unknown) {
      console.warn('[VendorApproval] fetch:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingShops();
  }, [fetchPendingShops]);

  const handleInspectKyc = async (path: string | null) => {
    if (!path) {
      toast.error("Aucun document fourni.");
      return;
    }
    
    const loadingToastId = toast.loading("Génération du lien sécurisé...");
    try {
      // Lien signé valable 5 minutes (300 secondes)
      const { data, error } = await supabase.storage.from('kyc-documents').createSignedUrl(path, 300);
      toast.dismiss(loadingToastId);

      if (data?.signedUrl) {
        const isPdf = path.toLowerCase().endsWith('.pdf');
        setViewer({ isOpen: true, url: data.signedUrl, type: isPdf ? 'pdf' : 'image' });
      } else {
        toast.error("Impossible de générer le lien de sécurité ou document introuvable.");
        console.warn(error);
      }
    } catch (err: unknown) {
      toast.dismiss(loadingToastId);
      toast.error("Erreur serveur lors de la lecture du Bucket.");
    }
  };

  const handleApprove = async (shop: VendorShopApplication) => {
    setProcessingId(shop.id);
    try {
      const { data: authData } = await supabase.auth.getUser();
      const adminId = authData?.user?.id || '00000000-0000-0000-0000-000000000000';

      const { error } = await supabase.rpc('approve_vendor_shop', {
        p_shop_id: shop.id,
        p_admin_id: adminId
      });

      if (!error) {
        // Broadcast instantané sur le canal du marchand pour transformer son UI en direct
        const channelName = `user_vendor_channel_${shop.user_id}`;
        const channel = supabase.channel(channelName);
        await channel.send({
          type: 'broadcast',
          event: 'shop_approved',
          payload: { shop_id: shop.id, status: 'active' }
        });
        supabase.removeChannel(channel);

        toast.success(`✅ Boutique "${shop.name}" approuvée ! Le marchand a accès à son atelier en direct.`);
        setShops(prev => prev.filter(s => s.id !== shop.id));
      } else {
        toast.error("Échec de la mutation SQL d'approbation.");
      }
    } catch (err: unknown) {
      console.warn(err);
      toast.error("Erreur réseau inattendue.");
    } finally {
      setProcessingId(null);
    }
  };

  const submitReject = async () => {
    if (!rejectModal.shopId || !rejectModal.reason.trim()) {
      toast.error("Veuillez renseigner le motif du rejet.");
      return;
    }
    setProcessingId(rejectModal.shopId);
    try {
      const { data: authData } = await supabase.auth.getUser();
      const adminId = authData?.user?.id || '00000000-0000-0000-0000-000000000000';

      const { error } = await supabase.rpc('reject_vendor_shop', {
        p_shop_id: rejectModal.shopId,
        p_admin_id: adminId,
        p_reason: rejectModal.reason
      });

      if (!error) {
        toast.success("Demande rejetée. Le marchand a été notifié.");
        setShops(prev => prev.filter(s => s.id !== rejectModal.shopId));
        setRejectModal({ isOpen: false, shopId: null, reason: '' });
      } else {
        toast.error("Erreur lors du rejet.");
      }
    } catch (err: unknown) {
      toast.error("Erreur réseau inattendue.");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header List */}
      <div className="flex items-center gap-3 border-b border-white/10 pb-4">
        <div className="p-2.5 rounded-xl border" style={{ backgroundColor: 'rgba(16,185,129,0.15)', borderColor: 'rgba(16,185,129,0.35)' }}>
          <ShieldCheck size={24} className="text-emerald-400" />
        </div>
        <div>
          <h2 className="text-lg font-black uppercase tracking-wider text-white">SAS d'Approbation (KYC)</h2>
          <p className="text-xs text-slate-400 font-mono flex items-center gap-2">
            <Clock size={12} /> {shops.length} demande(s) en attente d'arbitrage
          </p>
          <div className="mt-2 flex items-center">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase flex items-center gap-1.5 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              ((o)) Base de données synchronisée
            </span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center p-12 text-slate-400 font-mono text-sm animate-pulse">Chargement de la file d'attente...</div>
      ) : shops.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-black/20 rounded-3xl border border-white/5">
          <CheckCircle2 size={40} className="text-emerald-500 mb-3" />
          <p className="text-slate-300 font-bold">Aucune boutique en attente.</p>
          <p className="text-xs text-slate-500 mt-1">La file d'approbation est vide.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {shops.map(shop => {
            const isHighConfidence = shop.ai_score_percent >= 90;
            return (
              <div key={shop.id} className="bg-[#0D2650]/80 rounded-2xl border border-white/10 p-5 flex flex-col justify-between gap-5 transition hover:border-white/20">
                {/* En-tête Carte */}
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h3 className="text-lg font-black text-white flex items-center gap-2">
                      <Store size={18} className="text-slate-400" /> {shop.name}
                    </h3>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                      <MapPin size={12} /> {shop.pickup_address}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-purple-500/20 text-purple-400 border border-purple-500/30">
                    {shop.subscription_plan}
                  </span>
                </div>

                {/* Bloc IA MASTER */}
                <div className="bg-black/30 rounded-xl p-4 border border-white/5 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full" style={{ background: isHighConfidence ? '#10B981' : '#F59E0B' }} />
                  <div className="flex items-center gap-2 mb-2">
                    <BrainCircuit size={16} className={isHighConfidence ? "text-emerald-400" : "text-amber-400"} />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Analyse IA Heaven Terrence</span>
                    <span className="ml-auto text-xs font-black" style={{ color: isHighConfidence ? '#10B981' : '#F59E0B' }}>
                      {shop.ai_score_percent}% Fiable
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 italic font-mono leading-relaxed">
                    « {shop.ai_summary || "En attente de conclusion de l'IA"} »
                  </p>
                </div>

                {/* Actions Bar */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/5 mt-auto">
                  <button 
                    onClick={() => handleInspectKyc(shop.kyc_document_path)}
                    className="flex-1 min-w-[120px] flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white transition-all"
                  >
                    <Eye size={14} /> Pièce CNI
                  </button>
                  <button 
                    onClick={() => handleApprove(shop)}
                    disabled={processingId !== null}
                    className="flex-1 min-w-[120px] flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-xs font-black text-white uppercase tracking-wider transition-all disabled:opacity-50"
                  >
                    <CheckCircle2 size={16} /> Approuver
                  </button>
                  <button 
                    onClick={() => setRejectModal({ isOpen: true, shopId: shop.id, reason: '' })}
                    disabled={processingId !== null}
                    className="flex-shrink-0 w-12 flex items-center justify-center py-2.5 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white transition-all disabled:opacity-50"
                  >
                    <XCircle size={18} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODALE VISIONNEUSE PIÈCE D'IDENTITÉ (Glassmorphism) */}
      {viewer.isOpen && viewer.url && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
          <div className="relative w-full max-w-4xl bg-[#09101C]/80 border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col items-center justify-center min-h-[50vh] p-4">
            <div className="absolute top-4 left-6 flex items-center gap-2 text-slate-300 bg-black/50 px-3 py-1.5 rounded-full border border-white/10 z-10">
               <FileText size={14} /> <span className="text-xs font-bold uppercase tracking-wider">Visionneuse KYC Sécurisée</span>
            </div>
            <button 
              onClick={() => setViewer({ isOpen: false, url: null, type: 'image' })} 
              className="absolute top-4 right-4 bg-white/10 text-white p-2.5 rounded-full hover:bg-red-500 transition-all z-10 cursor-pointer"
            >
              <X size={18} />
            </button>
            
            {viewer.type === 'image' ? (
              <img src={viewer.url} alt="KYC Document" className="w-full h-auto max-h-[80vh] object-contain rounded-xl" />
            ) : (
              <iframe src={viewer.url} className="w-full h-[80vh] bg-white rounded-xl" title="PDF Document" />
            )}
          </div>
        </div>
      )}

      {/* MODALE DE REJET */}
      {rejectModal.isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="w-full max-w-md bg-[#0A1F44] border border-red-500/30 rounded-3xl p-6 shadow-2xl space-y-4">

            <h3 className="text-base font-black uppercase tracking-wider text-white flex items-center gap-2">
              <XCircle className="text-red-500" /> Motif du Rejet / Bloquage
            </h3>
            <p className="text-xs text-slate-400">Le créateur recevra ce motif exact sur son espace pour corriger sa demande.</p>
            <textarea 
              className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-red-500/50 transition-colors"
              rows={4} placeholder="Ex: CNI floue, l'adresse du shop est incomplète..."
              value={rejectModal.reason} 
              onChange={e => setRejectModal(prev => ({ ...prev, reason: e.target.value }))}
            />
            <div className="flex gap-3 pt-2">
              <button 
                onClick={() => setRejectModal({ isOpen: false, shopId: null, reason: '' })} 
                className="flex-1 py-3 rounded-xl border border-white/10 text-slate-300 font-bold text-xs hover:bg-white/5 transition-colors cursor-pointer"
              >
                Annuler
              </button>
              <button 
                onClick={submitReject} 
                disabled={processingId !== null}
                className="flex-1 py-3 rounded-xl bg-red-500 text-white font-black uppercase tracking-wider text-xs hover:bg-red-600 shadow-[0_0_15px_rgba(239,68,68,0.3)] transition-all disabled:opacity-50 cursor-pointer"
              >
                Confirmer le rejet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
