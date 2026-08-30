'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  Store, ShieldCheck, CheckCircle2, XCircle, Clock, 
  MapPin, FileText, User, RefreshCw, AlertTriangle
} from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { notifyVendorApproval, notifyVendorRejection } from '@/lib/notifications/vendorApprovalNotifier';

type PendingShop = {
  id: string;
  name: string;
  shop_name?: string;
  user_id: string;
  description?: string;
  subscription_tier?: string;
  pickup_address?: string;
  phone?: string;
  status: string;
  kyc_documents?: any;
  created_at: string;
};

export default function AdminVendorsApprovalPage() {
  const [pendingShops, setPendingShops] = useState<PendingShop[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingShops();

    // Ecoute WebSockets Supabase Realtime CDC sur la table shops
    const channel = supabase
      .channel('admin_vendors_sas_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'shops' }, () => {
        fetchPendingShops();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchPendingShops = async () => {
    setLoading(true);
    try {
      const { data: dbShops } = await supabase
        .from('shops')
        .select('*')
        .order('created_at', { ascending: false });

      if (dbShops && dbShops.length > 0) {
        setPendingShops(dbShops);
        setLoading(false);
        return;
      }

      // Demandes factices de démonstration pour le Super Hub Admin
      const fallbackShops: PendingShop[] = [
        {
          id: 'shop-2026-001',
          name: 'Dakar Streetwear Lab',
          user_id: 'usr-bruthes-01',
          description: 'Marque indépendante de streetwear urbain.',
          subscription_tier: 'Pro Business',
          pickup_address: 'Plateau, Rue Carnot x Wax, Dakar',
          phone: '+221 77 111 2233',
          status: 'pending',
          kyc_documents: { submittedDoc: 'Carte Nationale d\'Identité (CNI)', rccm: 'SN-DKR-2026-B-12' },
          created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString()
        },
        {
          id: 'shop-2026-002',
          name: 'Kora Luxury Couture',
          user_id: 'usr-katrina-02',
          description: 'Collection haute couture et tissus africains scellés NFC.',
          subscription_tier: 'Premium Collector',
          pickup_address: 'Almadies, Zone des Ambassades, Dakar',
          phone: '+221 78 555 9900',
          status: 'pending',
          kyc_documents: { submittedDoc: 'Registre du Commerce (RCCM)', ninea: '00984512' },
          created_at: new Date(Date.now() - 6 * 3600 * 1000).toISOString()
        }
      ];

      setPendingShops(fallbackShops);
    } catch (_) {} finally {
      setLoading(false);
    }
  };

  // ✅ Approuver la boutique
  const handleApproveShop = async (shop: PendingShop) => {
    setLoading(true);
    try {
      const { error: updateError } = await supabase
        .from('shops')
        .update({ status: 'active', subscription_tier: shop.subscription_tier || 'Pro Business' })
        .eq('id', shop.id);

      if (updateError) {
        console.warn('Erreur mise à jour statut boutique :', updateError.message);
      }

      // Notification Realtime & In-App Vendeur
      await notifyVendorApproval({
        shopId: shop.id,
        shopName: shop.name || shop.shop_name || 'Ma Boutique',
        vendorUserId: shop.user_id,
        vendorEmail: 'vendeur@novakorax.com',
        vendorName: shop.name
      });

      setPendingShops(pendingShops.map(s => s.id === shop.id ? { ...s, status: 'active' } : s));
      toast.success(`✨ Boutique "${shop.name}" approuvée avec succès ! L'Atelier Vendeur est débloqué.`);
    } catch (err: any) {
      toast.error(`Erreur : ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // ❌ Rejeter la boutique
  const handleRejectShop = async (shop: PendingShop) => {
    setLoading(true);
    try {
      const reason = "Justificatifs d'identité ou adresse de collecte non conformes.";

      const { error: rejectError } = await supabase
        .from('shops')
        .update({ status: 'rejected', rejection_reason: reason })
        .eq('id', shop.id);

      if (rejectError) {
        console.warn('Erreur rejet statut boutique :', rejectError.message);
      }

      // Notification Realtime & In-App Vendeur
      await notifyVendorRejection({
        shopId: shop.id,
        shopName: shop.name || shop.shop_name || 'Ma Boutique',
        vendorUserId: shop.user_id,
        vendorEmail: 'vendeur@novakorax.com',
        vendorName: shop.name,
        rejectionReason: reason
      });

      setPendingShops(pendingShops.map(s => s.id === shop.id ? { ...s, status: 'rejected' } : s));
      toast.info(`Demande pour "${shop.name}" rejetée et notifiée au vendeur.`);
    } catch (err: any) {
      toast.error(`Erreur : ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A1F44] text-white p-6 md:p-8 space-y-8">
      {/* En-Tête du Super Hub Admin SAS Marchand */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-orange-500/30 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-slate-950 font-black shadow-lg">
            <ShieldCheck size={28} />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black uppercase tracking-wider text-orange-400">
              SUPER HUB ADMIN • SAS DE VALIDATION MARCHAND
            </h1>
            <p className="text-xs text-slate-400 font-mono">Modération des demandes de boutiques et conformité KYC Novakorax</p>
          </div>
        </div>

        <button
          onClick={fetchPendingShops}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-cyan-300 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Synchro SAS Realtime
        </button>
      </header>

      {/* Grille des Demandes de Boutiques */}
      <main className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <Clock size={18} /> Demandes d&apos;Admission en Attente ({pendingShops.filter(s => s.status === 'pending').length})
          </h2>
        </div>

        {pendingShops.length === 0 ? (
          <div className="p-12 rounded-3xl border border-white/10 bg-[#0E244E]/50 text-center text-slate-400 space-y-2">
            <Store size={48} className="mx-auto text-slate-500" />
            <p className="text-xs">Aucune demande de boutique en attente de modération.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {pendingShops.map((shop) => (
              <div 
                key={shop.id}
                className={`p-6 rounded-3xl border backdrop-blur-2xl space-y-5 transition-all ${
                  shop.status === 'pending'
                    ? 'bg-[#0E244E]/90 border-amber-500/40 shadow-xl'
                    : shop.status === 'active'
                    ? 'bg-emerald-950/20 border-emerald-500/40'
                    : 'bg-red-950/20 border-red-500/40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-black/40 border border-white/15 flex items-center justify-center text-[#00E5FF] font-black text-lg">
                      🏪
                    </div>
                    <div>
                      <h3 className="text-base font-black text-white">{shop.name || shop.shop_name}</h3>
                      <p className="text-xs text-slate-400">{shop.description || 'Créateur de Mode / Streetwear'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 font-mono font-bold text-xs border border-purple-500/40">
                      Formule : {shop.subscription_tier || 'Pro Business'}
                    </span>

                    <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold uppercase border ${
                      shop.status === 'pending'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : shop.status === 'active'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-red-500/20 text-red-300 border-red-500/40'
                    }`}>
                      {shop.status === 'pending' ? '⏳ En Attente SAS' : shop.status === 'active' ? '✅ Approuvée' : '❌ Rejetée'}
                    </span>
                  </div>
                </div>

                {/* Détails du Dossier KYC & RAMASSAGE */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
                  <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                      <MapPin size={12} className="text-[#FF7A00]" /> Adresse de Ramassage Colis :
                    </span>
                    <p className="text-white font-bold">{shop.pickup_address || 'Non spécifiée'}</p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                      <User size={12} className="text-[#00E5FF]" /> Contact WhatsApp Commercial :
                    </span>
                    <p className="text-white font-bold">{shop.phone || '+221 77 000 0000'}</p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                      <FileText size={12} className="text-purple-400" /> Document KYC Soumis :
                    </span>
                    <p className="text-white font-bold">{shop.kyc_documents?.submittedDoc || 'CNI Récépissé'}</p>
                  </div>
                </div>

                {/* Actions Administrateur */}
                {shop.status === 'pending' && (
                  <div className="flex flex-wrap gap-4 pt-2">
                    <button
                      onClick={() => handleApproveShop(shop)}
                      disabled={loading}
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:scale-[1.01] transition-all cursor-pointer flex items-center gap-2"
                    >
                      <CheckCircle2 size={16} /> Approuver la boutique & Débloquer l&apos;Atelier →
                    </button>

                    <button
                      onClick={() => handleRejectShop(shop)}
                      disabled={loading}
                      className="px-6 py-3 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 font-bold text-xs uppercase transition-all cursor-pointer flex items-center gap-2"
                    >
                      <XCircle size={16} /> Rejeter / Demander des compléments
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
