'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldAlert, Eye, Share2, Database, CheckCircle2 } from 'lucide-react';

type PrivacySettingsTabProps = {
  isDarkMode: boolean;
};

export default function PrivacySettingsTab({ isDarkMode }: PrivacySettingsTabProps) {
  const [dataSharing, setDataSharing] = useState(true);
  const [activityTracking, setActivityTracking] = useState(false);
  const [publicProfile, setPublicProfile] = useState(true);

  const handleToggle = (settingName: string, state: boolean, setter: (val: boolean) => void) => {
    setter(!state);
    toast.success(`Paramètre "${settingName}" mis à jour avec succès !`);
  };

  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="border-b border-white/10 pb-4">
          <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <Eye size={20} /> Paramètres de Confidentialité Avancés
          </h3>
          <p className="text-xs text-slate-400 mt-1">Contrôlez strictement le partage de vos données personnelles et la visibilité de votre compte.</p>
        </div>

        <div className="space-y-4">
          
          {/* Partage de données */}
          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-[#00E5FF]/10 text-[#00E5FF]">
                <Share2 size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold">Partage de données partenaires</h4>
                <p className="text-[10px] text-slate-400">Autoriser l'échange sécurisé avec les services logistiques et de paiement</p>
              </div>
            </div>
            <button
              onClick={() => handleToggle('Partage de données', dataSharing, setDataSharing)}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer transition-all ${
                dataSharing 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                  : 'bg-white/10 text-slate-400'
              }`}
            >
              {dataSharing ? 'Activé' : 'Désactivé'}
            </button>
          </div>

          {/* Suivi d'activité */}
          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-[#FF7A00]/10 text-[#FF7A00]">
                <Database size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold">Suivi analytique avancé</h4>
                <p className="text-[10px] text-slate-400">Collecte des statistiques d'usage pour optimiser l'IA KATH</p>
              </div>
            </div>
            <button
              onClick={() => handleToggle('Suivi analytique', activityTracking, setActivityTracking)}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer transition-all ${
                activityTracking 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                  : 'bg-white/10 text-slate-400'
              }`}
            >
              {activityTracking ? 'Activé' : 'Désactivé'}
            </button>
          </div>

          {/* Profil Public Vendeur */}
          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400">
                <Eye size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold">Visibilité du Profil Vendeur</h4>
                <p className="text-[10px] text-slate-400">Permettre aux clients de voir votre boutique Novakorax</p>
              </div>
            </div>
            <button
              onClick={() => handleToggle('Profil Public', publicProfile, setPublicProfile)}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer transition-all ${
                publicProfile 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                  : 'bg-white/10 text-slate-400'
              }`}
            >
              {publicProfile ? 'Public' : 'Privé'}
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}