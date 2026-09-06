'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';
import { Sparkles, BellRing, Award, Clock, CheckCircle2 } from 'lucide-react';
import { MasterBridgeFederation } from '@/lib/ai/masterBridgeFederation';

type KathSmartHubProps = {
  isDarkMode: boolean;
};

export default function KathSmartHub({ isDarkMode }: KathSmartHubProps) {
  useEffect(() => {
    // Publier automatiquement la télémétrie KATH locale vers le pont IA Master
    const bridge = MasterBridgeFederation.getInstance();
    (bridge as any).publishTelemetry({
      userName: 'Valencia Malonga',
      userType: 'vendeur',
      koraxScore: 945,
      karmaPoints: 4850,
      modulesCompletion: {
        identity: true,
        contacts: true,
        payments: true,
        delivery: true,
        security: true
      },
      hasNfcPassport: true
    });
  }, []);

  const handleTestAlert = () => {
    toast.success("Alerte KATH : Paiement validé et sécurisé avec succès pour la commande #NX-9842.");
  };

  const timeline = [
    { id: 1, time: 'Il y a 10 min', text: 'KATH a optimisé les paramètres de sécurité biométrique.', status: 'Appliqué' },
    { id: 2, time: 'Il y a 2h', text: 'Recommandation de publication streetwear validée.', status: 'Succès' },
    { id: 3, time: 'Hier', text: 'Rotation automatique des clés API de développement.', status: 'Sécurisé' },
  ];

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900'
    }`}>
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-4">
        <div>
          <h3 className="text-xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <Sparkles size={20} /> Hub Intelligent & Badge KATH
          </h3>
          <p className="text-xs text-slate-400 mt-1">Timeline des actions KATH, mode adaptatif et notifications intelligentes.</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleTestAlert}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-1.5 cursor-pointer"
          >
            <BellRing size={14} /> Tester Alerte Intelligente
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Badge IA & Mode adaptatif */}
        <div className="p-5 rounded-2xl border border-[#00E5FF]/30 bg-[#00E5FF]/5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#00E5FF]">
            <Award size={18} /> Badge Officiel IA KATH Certifié
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Votre profil bénéficie du mode adaptatif dynamique. KATH ajuste automatiquement ses conseils selon votre rôle actuel (Vendeur / Créateur Novakorax).
          </p>
          <div className="flex items-center gap-2 pt-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-mono bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30 font-bold">
              Mode : Vendeur Actif & Sécurisé
            </span>
          </div>
        </div>

        {/* Timeline animée */}
        <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#FF7A00]">
            <Clock size={18} /> Timeline des Recommandations
          </div>
          <div className="space-y-2.5 pt-1">
            {timeline.map((item) => (
              <div key={item.id} className="flex items-start gap-2.5 text-xs">
                <CheckCircle2 size={14} className="text-emerald-400 mt-0.5 shrink-0" />
                <div className="space-y-0.5">
                  <p className="text-slate-200">{item.text}</p>
                  <span className="text-[10px] font-mono text-slate-400">{item.time} • <strong className="text-[#00E5FF]">{item.status}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}