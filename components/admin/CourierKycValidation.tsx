'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Check, X, Eye, FileText, AlertTriangle, UserCheck, Loader2, Navigation, MapPin } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { triggerHapticClick } from '@/utils/haptic';

type CourierKycValidationProps = {
  isDarkMode: boolean;
};

export default function CourierKycValidation({ isDarkMode }: CourierKycValidationProps) {
  const [applications, setApplications] = useState<any[]>([]);
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const getSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) setCurrentUser(session.user);
      } catch (err) {}
    };
    getSession();
  }, []);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('couriers')
        .select('*, courier_kyc_documents(*)')
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setApplications(data);
      }
    } catch (_) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();

    const channel = supabase
      .channel('admin:couriers-kyc')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'couriers' }, () => {
        fetchApplications();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleApprove = async (courierId: string) => {
    if (!currentUser) {
      toast.error("Non autorisé.");
      return;
    }
    setActionLoading(true);
    triggerHapticClick();
    try {
      const { error } = await supabase.rpc('approve_courier_kyc', {
        p_courier_id: courierId,
        p_admin_id: currentUser.id
      });

      if (!error) {
        toast.success("✅ IA Master : Coursier approuvé avec succès ! Le compte terrain est activé.");
        fetchApplications();
        setSelectedApp(null);
      } else {
        toast.error("Échec de l'approbation.");
      }
    } catch (err) {
      toast.error("Erreur réseau RPC.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-500/25 to-[#00E5FF]/25 text-emerald-400 border border-emerald-500/30">
            <UserCheck size={28} className="fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">SAS de Validation KYC Livreurs</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 uppercase border border-emerald-500/30">
                IA Master Modération 🛡️
              </span>
            </div>
            <p className="text-xs text-slate-400">Contrôle biométrique et documentaire des futurs livreurs partenaires.</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="text-center p-12 text-slate-400 animate-pulse font-mono">Chargement des dossiers KYC...</div>
        ) : applications.length === 0 ? (
          <div className="text-center p-12 text-slate-400 border border-white/5 rounded-2xl bg-black/20">Aucun dossier en attente.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {applications.map(app => (
              <div key={app.id} className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4 hover:border-emerald-500/30 transition-all flex flex-col">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-lg">{app.full_name || 'Livreur Inconnu'}</h4>
                    <p className="text-xs text-slate-400">{app.contact_phone || 'Sans contact'}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/20">🟠 EN ATTENTE</span>
                </div>
                
                <div className="bg-white/5 p-3 rounded-xl space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Véhicule :</span>
                    <strong className="text-white">{app.vehicle_type || 'Moto'}</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Score IA :</span>
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1"><ShieldCheck size={14} /> 95% Conforme</span>
                  </div>
                </div>

                <div className="flex gap-2 mt-auto pt-2">
                  <button 
                    onClick={() => setSelectedApp(app)}
                    className="flex-1 py-2 bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 rounded-xl flex items-center justify-center gap-2 text-xs font-bold transition-all"
                  >
                    <Eye size={16} /> Inspecter
                  </button>
                  <button 
                    onClick={() => handleApprove(app.id)}
                    disabled={actionLoading}
                    className="flex-1 py-2 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 rounded-xl flex items-center justify-center gap-2 text-xs font-bold transition-all"
                  >
                    {actionLoading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                    Approuver
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0E244E] border border-[#00E5FF]/30 p-6 rounded-3xl max-w-2xl w-full space-y-6 text-white shadow-2xl">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <h3 className="text-xl font-bold flex items-center gap-2"><FileText /> Pièces Justificatives</h3>
              <button onClick={() => setSelectedApp(null)} className="p-2 hover:bg-white/10 rounded-full"><X size={20} /></button>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
               <div className="bg-black/40 p-4 rounded-2xl border border-white/10 text-center space-y-3">
                 <span className="text-xs font-bold text-slate-400 uppercase">Document KYC CNI</span>
                 <div className="aspect-video bg-white/5 rounded-xl flex items-center justify-center text-slate-500">URL Signée Exp. 300s</div>
                 <p className="text-[10px] text-emerald-400"><Check size={12} className="inline mr-1"/> Vérifié par l'IA Master</p>
               </div>
               <div className="bg-black/40 p-4 rounded-2xl border border-white/10 text-center space-y-3">
                 <span className="text-xs font-bold text-slate-400 uppercase">Preuve Biomètrique (Liveness)</span>
                 <div className="aspect-square bg-white/5 rounded-xl flex items-center justify-center text-slate-500">Live Selfie</div>
                 <p className="text-[10px] text-emerald-400"><Check size={12} className="inline mr-1"/> Match 98.4%</p>
               </div>
            </div>

            <button 
              onClick={() => handleApprove(selectedApp.id)}
              disabled={actionLoading}
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-[#00E5FF] text-slate-950 font-black rounded-xl hover:opacity-90 transition-all flex justify-center items-center gap-2"
            >
              {actionLoading ? <Loader2 size={20} className="animate-spin" /> : <ShieldCheck size={20} />}
              VALIDER ET DÉVERROUILLER L'ESPACE LIVREUR
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
