'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Award, Trophy, Star, Users, Gift, Share2, ShieldCheck, CheckCircle, Sparkles } from 'lucide-react';
import CollectorCertificate from './CollectorCertificate';

type MemberStatusProps = {
  isDarkMode: boolean;
};

export default function MemberStatus({ isDarkMode }: MemberStatusProps) {
  const [userTotalDonations] = useState<number>(75000); // Quota actuel simulé
  const [referralCode] = useState<string>('NOVAKORAX-FHT-88');

  // Calcul du niveau de membre
  let currentTier = { name: 'Membre Bronze', color: 'text-amber-600 border-amber-600/30 bg-amber-600/10', nextGoal: 50000, progress: 100 };
  if (userTotalDonations >= 100000) {
    currentTier = { name: 'Membre Or 🥇', color: 'text-amber-400 border-amber-400/40 bg-amber-400/10', nextGoal: 250000, progress: (userTotalDonations / 250000) * 100 };
  } else if (userTotalDonations >= 50000) {
    currentTier = { name: 'Membre Argent 🥈', color: 'text-slate-300 border-slate-300/40 bg-slate-300/10', nextGoal: 100000, progress: (userTotalDonations / 100000) * 100 };
  }

  const handleCopyReferral = () => {
    navigator.clipboard.writeText(referralCode);
    toast.success("🔗 Lien de parrainage ambassadeur copié dans le presse-papier !");
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8 animate-fadeIn pb-16 text-white">
      
      {/* En-tête Statut & Badges */}
      <div className={`p-6 rounded-3xl border backdrop-blur-2xl shadow-xl flex items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#FF7A00]/30' : 'bg-white border-[#FF7A00]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-[#00E5FF]/20 text-[#FF7A00] border border-[#FF7A00]/30">
            <Award size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black uppercase tracking-wider">Statut de Membre Solidaire</h3>
              <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase border ${currentTier.color}`}>
                {currentTier.name}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Vos contributions vous confèrent des privilèges exclusifs sur l'écosystème Novakorax.
            </p>
          </div>
        </div>
      </div>

      {/* Carte Quota & Progression */}
      <div className="p-6 md:p-8 rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-[#00E5FF] uppercase">Total Cumulé des Dons</span>
            <h4 className="text-2xl font-black font-mono text-white">{userTotalDonations.toLocaleString()} FCFA</h4>
          </div>
          <div className="p-3 rounded-2xl bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-[#00E5FF]">
            <Trophy size={24} />
          </div>
        </div>

        {/* Barre de progression */}
        <div className="space-y-2">
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span>Palier actuel : {currentTier.name}</span>
            <span>Prochain objectif : {currentTier.nextGoal.toLocaleString()} FCFA</span>
          </div>
          <div className="w-full h-3 rounded-full bg-white/5 border border-white/10 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] rounded-full transition-all duration-1000"
              style={{ width: `${Math.min(currentTier.progress, 100)}%` }}
            />
          </div>
        </div>

        {/* Avantages Débloqués */}
        <div className="space-y-3 pt-2">
          <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles size={14} className="text-[#FF7A00]" /> Vos Avantages Exclusifs Actifs :
          </h5>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { title: 'Réduction Market -15%', desc: 'Appliquée automatiquement sur tous vos paniers.' },
              { title: 'Badge VIP sur Profil', desc: 'Visible dans les classements et commentaires.' },
              { title: 'Accès Événements Privés', desc: 'Invitations aux lancements FHT & Novakorax.' },
              { title: 'Micro-dons Automatisés', desc: '100 FCFA versés par tranche de 10k d’achats.' },
            ].map((adv, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <div className="flex items-center gap-2">
                  <CheckCircle size={14} className="text-emerald-400 shrink-0" />
                  <h6 className="text-xs font-black text-white">{adv.title}</h6>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">{adv.desc}</p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Programme Ambassadeur / Parrainage */}
      <div className="p-6 md:p-8 rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl shadow-2xl space-y-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Users size={18} className="text-[#00E5FF]" />
            <h4 className="text-sm font-black text-white uppercase tracking-wider">Programme Ambassadeur & Parrainage</h4>
          </div>
          <p className="text-xs text-slate-400">
            Invitez vos proches à soutenir la Fondation HT et gagnez des bonus de réduction exclusifs.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Votre Code Ambassadeur Unique</span>
            <p className="text-sm font-mono font-black text-[#00E5FF]">{referralCode}</p>
          </div>
          <button
            onClick={handleCopyReferral}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-md hover:opacity-90 transition-all flex items-center gap-1.5"
          >
            <Share2 size={14} /> Copier le Lien
          </button>
        </div>
      </div>

      {/* Certificat Collector de Test de la Fondation */}
      <div className="space-y-4">
        <h4 className="text-xs font-black uppercase text-amber-400 tracking-widest text-center">Votre Certificat Collector Obtenu</h4>
        <CollectorCertificate
          serialNumber="FHT-NOVA-2026-008"
          productName="Parka Technique Cyber-Storm Collector"
          buyerName="Bruthes Myguel"
          purchaseDate={new Date().toLocaleDateString()}
          blockchainHash="0x8f2c3de9b1580aa447d928fc8833917de2e3b2e59178bf77a94ee2e18501ab0b"
          donationAmount={5000}
          isDarkMode={isDarkMode}
        />
      </div>

    </div>
  );
}