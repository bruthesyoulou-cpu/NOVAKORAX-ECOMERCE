'use client';

import React, { useState, useEffect } from 'react';
import { X, FileText, CheckCircle2, ShieldAlert, Award, FileCheck, HelpCircle } from 'lucide-react';
import { triggerHapticClick } from '@/utils/haptic';
import { supabase } from '@/utils/supabaseClient';

type CourierKycViewerModalProps = {
  isOpen: boolean;
  onClose: () => void;
  courierId?: string;
};

export default function CourierKycViewerModal({
  isOpen,
  onClose,
  courierId
}: CourierKycViewerModalProps) {
  const [kycStatus, setKycStatus] = useState<'pending' | 'verified' | 'failed'>('pending');
  const [documents, setDocuments] = useState({
    cni: { name: "Carte Nationale d'Identité (CNI)", status: "verified", date: "24/08/2026" },
    permit: { name: "Permis de conduire (Catégorie A/B)", status: "verified", date: "24/08/2026" },
    insurance: { name: "Assurance du véhicule & Carte grise", status: "verified", date: "25/08/2026" }
  });

  useEffect(() => {
    if (!isOpen) return;

    async function loadKycStatus() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
          .from('couriers')
          .select('kyc_status')
          .eq('profile_id', user.id)
          .single();

        if (!error && data) {
          setKycStatus(data.kyc_status as any || 'pending');
        }
      } catch (err) {
        console.error("Erreur de chargement du statut KYC :", err);
      }
    }
    loadKycStatus();
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
      <div className="w-full max-w-sm rounded-3xl bg-[#0A1F44] border border-cyan-500/40 shadow-[0_0_40px_rgba(0,229,255,0.25)] overflow-hidden flex flex-col">
        
        {/* En-tête */}
        <div className="p-4 border-b border-white/10 bg-black/20 flex items-center justify-between">
          <div className="flex items-center gap-2 text-cyan-400">
            <FileText size={18} />
            <h4 className="text-xs font-black uppercase tracking-wider">Documents & KYC</h4>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg bg-white/5 text-slate-400 hover:text-white cursor-pointer">
            <X size={16} />
          </button>
        </div>

        {/* Corps */}
        <div className="p-5 space-y-6">
          {/* Badge Certification */}
          <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-white/5 border border-white/10 relative overflow-hidden">
            {kycStatus === 'verified' ? (
              <>
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mb-3 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                  <Award size={36} />
                </div>
                <h5 className="text-sm font-black text-white uppercase tracking-wider">Livreur Certifié Officiel</h5>
                <p className="text-[10px] text-slate-400 font-mono mt-1">Identité vérifiée par Card 22 et Smile ID</p>
                <div className="mt-3 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 size={12} /> Compte actif
                </div>
              </>
            ) : kycStatus === 'failed' ? (
              <>
                <div className="w-16 h-16 rounded-full bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400 mb-3 shadow-[0_0_20px_rgba(239,68,68,0.3)]">
                  <ShieldAlert size={36} />
                </div>
                <h5 className="text-sm font-black text-white uppercase tracking-wider">Dossier Rejeté</h5>
                <p className="text-[10px] text-slate-400 font-mono mt-1">Vos documents ne sont pas valides ou ont expiré.</p>
                <div className="mt-3 px-3 py-1 rounded-full bg-red-500/20 text-red-400 text-[10px] font-bold border border-red-500/30 flex items-center gap-1">
                  <X size={12} /> Non-conforme
                </div>
              </>
            ) : (
              <>
                <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 mb-3 animate-pulse shadow-[0_0_20px_rgba(245,158,11,0.3)]">
                  <HelpCircle size={36} />
                </div>
                <h5 className="text-sm font-black text-white uppercase tracking-wider">KYC en cours de revue</h5>
                <p className="text-[10px] text-slate-400 font-mono mt-1">Dossier en cours d'examen par nos administrateurs.</p>
                <div className="mt-3 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30 flex items-center gap-1">
                  En attente
                </div>
              </>
            )}
          </div>

          {/* Liste des Documents et Statut */}
          <div className="space-y-3">
            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Pièces justificatives</span>

            {Object.entries(documents).map(([key, doc]) => (
              <div key={key} className="p-3.5 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-white">{doc.name}</div>
                  <div className="text-[9px] text-slate-500 font-mono">Soumis le {doc.date}</div>
                </div>
                <div className="flex items-center gap-1 text-[10px] font-bold font-mono text-emerald-400">
                  <FileCheck size={14} /> Vérifié
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg cursor-pointer"
          >
            Fermer
          </button>
        </div>

      </div>
    </div>
  );
}
