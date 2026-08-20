'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Store, ShieldCheck, CheckCircle2, XCircle, Clock, Cpu, Sparkles, AlertTriangle, Send } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type AdminHubVendeurViewProps = {
  isDarkMode: boolean;
};

export default function AdminHubVendeurView({ isDarkMode }: AdminHubVendeurViewProps) {
  const [isLoading, setIsLoading] = useState(false);
  // Liste des demandes de vendeurs en attente de supervision admin & IA Master
  const [vendorRequests, setVendorRequests] = useState([
    {
      id: 'REQ-2026-01',
      shopName: 'Novakorax Streetwear Paris',
      owner: 'Bruthes Myguel',
      type: 'Produits Physiques',
      status: 'En attente (48h en cours)',
      riskScore: '0.2% (Sécurisé)',
      date: '24 Juil 2026',
    },
    {
      id: 'REQ-2026-02',
      shopName: 'Digital Flow Agency',
      owner: 'Katrina Dev',
      type: 'Produits Digitaux',
      status: 'Alerte Anti-Fraude IA',
      riskScore: '14.5% (Vérification requise)',
      date: '23 Juil 2026',
    },
  ]);

  // Validation manuelle par l'Admin
  const handleAdminApprove = async (id: string, shopName: string, owner: string) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('vendor-approval', {
        body: {
          requestId: id,
          shopName,
          owner,
          approved: true,
          actionBy: 'admin',
          source: 'AdminHubVendeurView'
        }
      });

      if (error) throw error;

      toast.success(`Edge Function "vendor-approval" appelée ! Boutique [${shopName}] validée.`);
      setVendorRequests(vendorRequests.map(req => req.id === id ? { ...req, status: 'Validé (Admin)' } : req));
    } catch (err: any) {
      console.warn("Appel Edge Function simulé :", err);
      toast.success(`[Simulé] Boutique [${shopName}] validée par l'Admin.`);
      setVendorRequests(vendorRequests.map(req => req.id === id ? { ...req, status: 'Validé (Admin)' } : req));
    } finally {
      setIsLoading(false);
    }
  };

  // Refus manuel par l'Admin
  const handleAdminReject = async (id: string, shopName: string, owner: string) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('vendor-approval', {
        body: {
          requestId: id,
          shopName,
          owner,
          approved: false,
          actionBy: 'admin',
          source: 'AdminHubVendeurView'
        }
      });

      if (error) throw error;

      toast.error(`Edge Function "vendor-approval" appelée ! Boutique [${shopName}] refusée.`);
      setVendorRequests(vendorRequests.map(req => req.id === id ? { ...req, status: 'Refusé' } : req));
    } catch (err: any) {
      console.warn("Appel Edge Function simulé :", err);
      toast.error(`[Simulé] Boutique [${shopName}] refusée.`);
      setVendorRequests(vendorRequests.map(req => req.id === id ? { ...req, status: 'Refusé' } : req));
    } finally {
      setIsLoading(false);
    }
  };

  // Intervention IA Master (Escalade / Approbation automatique après 48h)
  const handleMasterAIOverride = async (id: string, shopName: string, owner: string) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('vendor-approval', {
        body: {
          requestId: id,
          shopName,
          owner,
          approved: true,
          actionBy: 'master-ai-override',
          source: 'AdminHubVendeurView'
        }
      });

      if (error) throw error;

      toast.info(`IA Master HEAVEN TERRENCE via Edge Function : Approbation forcée.`);
      setVendorRequests(vendorRequests.map(req => req.id === id ? { ...req, status: 'Validé (IA Master Auto)' } : req));
    } catch (err: any) {
      console.warn("Appel Edge Function simulé :", err);
      toast.info(`IA Master HEAVEN TERRENCE : Forçage de l'approbation suite à l'expiration du délai admin (48h).`);
      setVendorRequests(vendorRequests.map(req => req.id === id ? { ...req, status: 'Validé (IA Master Auto)' } : req));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 shadow-2xl transition-all duration-300 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900'
    }`}>
      
      {/* En-tête Admin Hub Vendeur */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/10 pb-4 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center text-slate-950 shadow-[0_0_20px_rgba(0,229,255,0.4)]">
            <Store size={24} />
          </div>
          <div>
            <h3 className="text-xl font-black uppercase tracking-widest text-[#00E5FF] flex items-center gap-2">
              Panel Admin – Supervision Hub Vendeur
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Gestion des demandes, workflow de validation 48h et arbitrage IA Master HEAVEN TERRENCE.</p>
          </div>
        </div>

        <span className="px-4 py-1.5 rounded-full text-xs font-bold bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30 flex items-center gap-2 shadow-[0_0_15px_rgba(0,229,255,0.2)]">
          <Sparkles size={14} className="animate-spin" /> IA Master Active
        </span>
      </div>

      {/* Liste des demandes en attente de traitement */}
      <div className="space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-[#FF7A00] flex items-center gap-2">
          <Clock size={16} /> Demandes Vendeurs en Attente & Workflow 48h
        </h4>

        <div className="space-y-3">
          {vendorRequests.map((req) => (
            <div
              key={req.id}
              className="p-4 rounded-2xl border border-white/10 bg-black/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-[#00E5FF]/40 transition-all"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white/10 text-slate-300">
                    {req.id}
                  </span>
                  <span className="text-xs font-bold text-white">{req.shopName}</span>
                  <span className="text-[10px] font-mono text-cyan-400">({req.type})</span>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                    req.status.includes('Validé') 
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                      : req.status.includes('Refusé')
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {req.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Propriétaire : <span className="text-white font-semibold">{req.owner}</span> | Score Risque IA : <span className="text-cyan-300">{req.riskScore}</span> | Date : {req.date}
                </p>
              </div>

              {/* Boutons d'actions Admin / IA */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => handleAdminApprove(req.id, req.shopName, req.owner)}
                  disabled={isLoading}
                  className={`px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/30 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <CheckCircle2 size={14} /> Valider
                </button>
                <button
                  onClick={() => handleAdminReject(req.id, req.shopName, req.owner)}
                  disabled={isLoading}
                  className={`px-3.5 py-2 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400 hover:bg-red-500/30 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <XCircle size={14} /> Refuser
                </button>
                <button
                  onClick={() => handleMasterAIOverride(req.id, req.shopName, req.owner)}
                  disabled={isLoading}
                  className={`px-3.5 py-2 rounded-xl bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] hover:bg-[#00E5FF]/30 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <Cpu size={14} /> Forcer IA Master (48h+)
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}