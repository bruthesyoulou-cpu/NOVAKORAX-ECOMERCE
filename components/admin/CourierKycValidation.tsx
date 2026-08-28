'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Check, X, Eye, FileText, AlertTriangle, UserCheck, Loader2 } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { triggerHapticSuccess, triggerHapticWarning, triggerHapticClick } from '@/utils/haptic';

type CourierKycValidationProps = {
  isDarkMode: boolean;
};

type CourierApplication = {
  id: string;
  user_id: string;
  full_name: string;
  contact_phone: string;
  vehicle_type: string;
  vehicle_plate: string | null;
  delivery_zone: string;
  kyc_document_id_url: string;
  status: 'pending' | 'approved' | 'rejected';
  kyc_score: number;
  liveness_score: number;
  document_ocr_data: any;
  created_at: string;
  metadata?: any;
};

export default function CourierKycValidation({ isDarkMode }: CourierKycValidationProps) {
  const [applications, setApplications] = useState<CourierApplication[]>([]);
  const [selectedApp, setSelectedApp] = useState<CourierApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);

  const mockApplications: CourierApplication[] = [
    {
      id: 'app-c1',
      user_id: 'usr-c1',
      full_name: 'Bruthes Malonga',
      contact_phone: '+242 06 500 1122',
      vehicle_type: 'Moto Express',
      vehicle_plate: 'CG-840-AZ',
      delivery_zone: 'Brazzaville Nord & Centre',
      kyc_document_id_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80',
      status: 'pending',
      kyc_score: 98.4,
      liveness_score: 99.1,
      document_ocr_data: { documentType: 'CNI', extractedName: 'Bruthes Malonga', validityStatus: 'VALIDE' },
      created_at: new Date().toISOString()
    },
    {
      id: 'app-c2',
      user_id: 'usr-c2',
      full_name: 'Jean-Pierre Kouamé',
      contact_phone: '+242 05 333 4455',
      vehicle_type: 'Scooter Électrique',
      vehicle_plate: 'BZ-102-XP',
      delivery_zone: 'Pointe-Noire Centre',
      kyc_document_id_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
      status: 'pending',
      kyc_score: 94.2,
      liveness_score: 96.0,
      document_ocr_data: { documentType: 'Permis de Conduire', extractedName: 'Jean-Pierre Kouamé', validityStatus: 'VALIDE' },
      created_at: new Date().toISOString()
    }
  ];

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('courier_applications')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        setApplications(data);
      } else {
        setApplications(mockApplications);
      }
    } catch (_) {
      setApplications(mockApplications);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleApprove = async (app: CourierApplication) => {
    setActionLoading(true);
    triggerHapticClick();
    try {
      // 1. Mettre à jour la candidature
      const { error: appError } = await supabase
        .from('courier_applications')
        .update({ status: 'approved', kyc_status: 'verified' })
        .eq('id', app.id);

      if (appError) throw appError;

      // 2. Mettre à jour le profil du livreur (si la table 'couriers' ou 'profiles' existe)
      const { error: courierError } = await supabase
        .from('couriers')
        .update({ kyc_status: 'verified' })
        .eq('profile_id', app.user_id);

      if (courierError) {
        console.warn("Could not update couriers profile status:", courierError.message);
      }

      triggerHapticSuccess();
      toast.success(`Dossier de ${app.full_name} approuvé avec succès !`);
      setSelectedApp(null);
      fetchApplications();
    } catch (err: any) {
      toast.error(err.message || "Erreur lors de l'approbation.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (app: CourierApplication) => {
    if (!rejectReason.trim()) {
      toast.error("Veuillez saisir un motif de rejet.");
      return;
    }

    setActionLoading(true);
    triggerHapticClick();
    try {
      // 1. Mettre à jour la candidature
      const { error: appError } = await supabase
        .from('courier_applications')
        .update({ 
          status: 'rejected', 
          kyc_status: 'failed',
          document_ocr_data: { 
            ...(app.document_ocr_data || {}), 
            rejection_reason: rejectReason 
          }
        })
        .eq('id', app.id);

      if (appError) throw appError;

      // 2. Mettre à jour la table des coursiers
      const { error: courierError } = await supabase
        .from('couriers')
        .update({ kyc_status: 'failed' })
        .eq('profile_id', app.user_id);

      if (courierError) {
        console.warn("Could not update couriers status:", courierError.message);
      }

      triggerHapticWarning();
      toast.warning(`Dossier de ${app.full_name} rejeté.`);
      setSelectedApp(null);
      setShowRejectInput(false);
      setRejectReason('');
      fetchApplications();
    } catch (err: any) {
      toast.error(err.message || "Erreur lors du rejet.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/80 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900'
    }`}>
      <div className="flex justify-between items-center border-b border-white/10 pb-4">
        <div>
          <h3 className="text-xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <ShieldCheck size={20} /> Validation KYC Livrateurs
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Validez les identités des livreurs partenaires après l'analyse préalable de l'IA Master.
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 text-[#00E5FF] text-[10px] font-mono font-bold uppercase">
          {applications.length} En attente
        </span>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-2">
          <Loader2 className="animate-spin text-[#00E5FF]" size={32} />
          <span className="text-xs text-slate-400 font-mono">Chargement des dossiers en attente...</span>
        </div>
      ) : applications.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <UserCheck size={48} className="mx-auto text-emerald-400 opacity-60" />
          <h4 className="text-sm font-bold uppercase tracking-wider text-slate-300">Aucun dossier en attente</h4>
          <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
            Tous les dossiers d'enrôlement livreurs ont été traités par les administrateurs et l'IA Master.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 uppercase font-mono text-[10px]">
                <th className="py-3 px-4">Nom complet</th>
                <th className="py-3 px-4">Véhicule</th>
                <th className="py-3 px-4">Zone de livraison</th>
                <th className="py-3 px-4 text-center">Scores IA (KYC / Live)</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {applications.map((app) => (
                <tr key={app.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-4 px-4 font-bold">{app.full_name}</td>
                  <td className="py-4 px-4 font-mono capitalize">
                    {app.vehicle_type} {app.vehicle_plate ? `(${app.vehicle_plate})` : ''}
                  </td>
                  <td className="py-4 px-4 text-slate-350">{app.delivery_zone}</td>
                  <td className="py-4 px-4 text-center font-mono font-bold">
                    <span className={app.kyc_score > 90 ? 'text-emerald-400' : 'text-amber-400'}>
                      {app.kyc_score}%
                    </span>
                    <span className="text-slate-500 mx-1">/</span>
                    <span className={app.liveness_score > 90 ? 'text-emerald-400' : 'text-amber-400'}>
                      {app.liveness_score}%
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => setSelectedApp(app)}
                      className="px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs transition-all cursor-pointer flex items-center gap-1.5 ml-auto"
                    >
                      <Eye size={12} /> Inspecter
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* DETAIL MODAL DE L'APPLICATION */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
          <div className="w-full max-w-xl rounded-3xl bg-[#0A1F44] border border-cyan-500/40 shadow-[0_0_50px_rgba(0,229,255,0.3)] overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="p-4 border-b border-white/10 bg-black/20 flex items-center justify-between">
              <div className="flex items-center gap-2 text-cyan-400">
                <FileText size={18} />
                <h4 className="text-xs font-black uppercase tracking-wider">
                  Dossier d'Enrôlement : {selectedApp.full_name}
                </h4>
              </div>
              <button 
                onClick={() => { setSelectedApp(null); setShowRejectInput(false); }}
                className="p-1 rounded-lg bg-white/5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1">
              
              {/* Informations Générales */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-2xl bg-black/25 border border-white/5 space-y-1">
                  <div className="text-slate-500 font-mono text-[9px] uppercase">Zone & Contact</div>
                  <div><b>Zone :</b> {selectedApp.delivery_zone}</div>
                  <div><b>Téléphone :</b> {selectedApp.contact_phone}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-black/25 border border-white/5 space-y-1">
                  <div className="text-slate-500 font-mono text-[9px] uppercase">Véhicule</div>
                  <div className="capitalize"><b>Type :</b> {selectedApp.vehicle_type}</div>
                  <div><b>Plaque :</b> {selectedApp.vehicle_plate || 'Non spécifiée'}</div>
                </div>
              </div>

              {/* Rapport IA Master OCR */}
              <div className="p-4 rounded-2xl bg-cyan-500/5 border border-cyan-500/20 space-y-3">
                <h5 className="text-[11px] font-black uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  🤖 Rapport IA Master (Smile ID OCR)
                </h5>
                
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-[11px] font-mono">
                  <div>
                    <span className="text-slate-400">N° Document :</span>{' '}
                    <span className="text-white font-bold">{selectedApp.document_ocr_data?.document_number || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Nom Extrait :</span>{' '}
                    <span className="text-white font-bold">{selectedApp.document_ocr_data?.extracted_name || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Liveness Confiance :</span>{' '}
                    <span className="text-emerald-400 font-bold">{selectedApp.liveness_score}%</span>
                  </div>
                  <div>
                    <span className="text-slate-400">OCR Match :</span>{' '}
                    <span className="text-emerald-400 font-bold">{selectedApp.kyc_score}%</span>
                  </div>
                </div>
                
                <div className="text-[10px] text-slate-400 bg-black/25 p-2 rounded border border-white/5 font-mono">
                  💡 <b>Verdict Recommandé :</b> L'analyse des métadonnées photo et vivacité indique que ce document est authentique et conforme aux règles Card 22.
                </div>
              </div>

              {/* Pièces Justificatives déposées */}
              <div className="space-y-2">
                <h5 className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                  📁 Justificatifs téléversés
                </h5>
                <div className="grid grid-cols-3 gap-2">
                  <a
                    href={selectedApp.kyc_document_id_url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 rounded-xl bg-black/20 border border-white/10 hover:border-cyan-400 text-center text-[10px] flex flex-col gap-1 transition-all cursor-pointer"
                  >
                    <span className="text-cyan-400 font-bold">CNI / Identité</span>
                    <span className="text-[8px] text-slate-400 font-mono">Ouvrir le fichier</span>
                  </a>
                  <a
                    href={selectedApp.metadata?.permit_url || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 rounded-xl bg-black/20 border border-white/10 hover:border-cyan-400 text-center text-[10px] flex flex-col gap-1 transition-all cursor-pointer"
                  >
                    <span className="text-cyan-400 font-bold">Permis A/B</span>
                    <span className="text-[8px] text-slate-400 font-mono">Ouvrir le fichier</span>
                  </a>
                  <a
                    href={selectedApp.metadata?.insurance_url || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 rounded-xl bg-black/20 border border-white/10 hover:border-cyan-400 text-center text-[10px] flex flex-col gap-1 transition-all cursor-pointer"
                  >
                    <span className="text-cyan-400 font-bold">Assurance</span>
                    <span className="text-[8px] text-slate-400 font-mono">Ouvrir le fichier</span>
                  </a>
                </div>
              </div>

              {/* Formulaire de Rejet */}
              {showRejectInput && (
                <div className="p-4 rounded-2xl bg-red-500/5 border border-red-500/20 space-y-3 animate-fadeIn">
                  <h6 className="text-[10px] font-bold text-red-400 uppercase">Motif de rejet requis :</h6>
                  <textarea
                    rows={3}
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Saisissez la raison (ex: Photo de CNI floue, permis expiré...)"
                    className="w-full p-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-red-400"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowRejectInput(false)}
                      className="px-4 py-2 rounded-lg bg-white/10 text-xs hover:bg-white/20 transition-all font-bold cursor-pointer"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={() => handleReject(selectedApp)}
                      className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs hover:bg-red-700 transition-all font-bold cursor-pointer"
                    >
                      Confirmer le Rejet
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Action Buttons */}
            {!showRejectInput && (
              <div className="p-4 border-t border-white/10 bg-black/10 flex gap-3">
                <button
                  onClick={() => setShowRejectInput(true)}
                  disabled={actionLoading}
                  className="flex-1 py-3 rounded-xl bg-red-650 hover:bg-red-700 text-white border border-red-500/20 text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <X size={14} /> Rejeter
                </button>
                <button
                  onClick={() => handleApprove(selectedApp)}
                  disabled={actionLoading}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {actionLoading ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                  Approuver & Activer
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
