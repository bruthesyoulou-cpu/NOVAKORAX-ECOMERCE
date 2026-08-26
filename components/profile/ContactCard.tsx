'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ArrowLeft, Mail, Phone, Share2, QrCode, FileText, Image as ImageIcon, Bluetooth, Smartphone, History, Eye, ShieldCheck, Bot, CheckCircle, Lock, Unlock } from "lucide-react";
import { triggerCardDownload } from '@/lib/export/businessCardExport';

type ContactCardProps = {
  isDarkMode: boolean;
  onBack: () => void;
  sharedPhone: string;
  sharedEmail: string;
  firstName: string;
  lastName: string;
  profileType: 'client' | 'vendeur';
};

export default function ContactCard({ isDarkMode, onBack, sharedPhone, sharedEmail, firstName, lastName, profileType }: ContactCardProps) {
  const [isLocked, setIsLocked] = useState<boolean>(true);
  const [secondaryEmail, setSecondaryEmail] = useState<string>('contact.professionnel@novakorax.com');
  const [phoneVisibility, setPhoneVisibility] = useState<'public' | 'contacts'>('public');
  const [emailVisiblity, setEmailVisiblity] = useState<'public' | 'contacts'>('public');
  const [activeTab, setActiveTab] = useState<'details' | 'digitalcard' | 'sharing' | 'history'>('details');

  const handleExportPDF = async () => {
    toast.loading("Génération du document PDF de la carte de visite...");
    await triggerCardDownload({
      firstName,
      lastName,
      nickname: profileType === 'vendeur' ? '⭐ Vendeur Pro' : '🛡️ Client VIP',
      email: sharedEmail,
      phone: sharedPhone,
      role: profileType === 'vendeur' ? 'Vendeur Pro' : 'Client VIP',
      koraxScore: 785
    }, 'pdf');
    toast.dismiss();
    toast.success("Carte de visite PDF exportée avec succès !");
  };

  const handleExportPNG = async () => {
    toast.loading("Génération de l'image PNG de la carte de visite...");
    await triggerCardDownload({
      firstName,
      lastName,
      nickname: profileType === 'vendeur' ? '⭐ Vendeur Pro' : '🛡️ Client VIP',
      email: sharedEmail,
      phone: sharedPhone,
      role: profileType === 'vendeur' ? 'Vendeur Pro' : 'Client VIP',
      koraxScore: 785
    }, 'png');
    toast.dismiss();
    toast.success("Carte de visite PNG exportée avec succès !");
  };

  const handleShareBluetooth = () => {
    toast.info("Recherche d'appareils à proximité via Bluetooth...");
  };

  const handleNfcTap = () => {
    toast.success("Mode NFC actif : Approchez un autre appareil pour le Tap & Share !");
  };

  const handleSaveContacts = () => {
    setIsLocked(true);
    toast.success("Paramètres de coordonnées enregistrés et verrouillés !");
  };

  return (
    <div className="space-y-6">
      
      {/* En-tête avec bouton retour, titre et verrouillage */}
      <header className="mb-6 border-b border-orange-900/50 pb-6 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="group flex items-center justify-center w-10 h-10 rounded-full border border-orange-500/20 text-orange-500 hover:border-orange-500 hover:bg-orange-500/10 transition-all duration-300 hover:scale-110 cursor-pointer"
            title="Retour au Hub Profil"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform duration-300" />
          </button>
          <h1 className="text-2xl md:text-3xl font-bold tracking-widest text-orange-500">2. COORDONNÉES</h1>
        </div>

        <button
          onClick={() => {
            setIsLocked(!isLocked);
            toast.info(isLocked ? "Mode édition des coordonnées déverrouillé." : "Coordonnées reverrouillées.");
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-bold transition-all duration-300 cursor-pointer shadow-lg ${
            isLocked 
              ? 'border-white/10 bg-black/40 text-slate-300 hover:border-[#00E5FF] hover:text-[#00E5FF]' 
              : 'border-[#FF7A00] bg-[#FF7A00]/20 text-[#FF7A00] shadow-[0_0_15px_rgba(255,122,0,0.4)] animate-pulse'
          }`}
        >
          {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
          <span>{isLocked ? "Modifier" : "En édition"}</span>
        </button>
      </header>

      {/* Navigation interne de la Card Coordonnées */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { id: 'details', label: 'Coordonnées', icon: '📞' },
          { id: 'digitalcard', label: 'Carte de Visite', icon: '' },
          { id: 'sharing', label: 'Partage & NFC', icon: '📡' },
          { id: 'history', label: 'Historique', icon: '📜' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-[#00E5FF]/20 to-[#FF7A00]/20 border-[#00E5FF] text-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.2)]'
                : isDarkMode ? 'bg-black/20 border-white/10 text-slate-400' : 'bg-white/60 border-slate-200 text-slate-600'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* CONTENU ONGLET 1 : DÉTAILS & SYNCHRONISATION */}
      {activeTab === 'details' && (
        <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl animate-fadeIn shadow-2xl space-y-6 ${
          isDarkMode ? 'bg-[#0A1F44]/80 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900'
        }`}>
          <div className="flex items-center justify-between border-b pb-4 border-slate-500/20">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-[#00E5FF]">
                Canaux de Contact & Synchronisation
              </h3>
              <p className="text-xs text-slate-400">Le téléphone et l'e-mail principal sont synchronisés depuis l'Identité Visuelle</p>
            </div>
            <span className="px-3 py-1 rounded-full text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
              <ShieldCheck size={12} /> Vérifié par Admin
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Numéro de téléphone (synchro Identité Visuelle) */}
            <div className="p-4 rounded-2xl border border-white/10 bg-black/20 space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1">
                  <Phone size={12} className="text-[#00E5FF]" /> Numéro de téléphone (Synchro)
                </label>
                <select
                  disabled={isLocked}
                  value={phoneVisibility}
                  onChange={(e) => setPhoneVisibility(e.target.value as any)}
                  className="text-[10px] px-2 py-0.5 rounded border border-white/10 bg-black/40 text-slate-300 outline-none cursor-pointer"
                >
                  <option value="public">Public</option>
                  <option value="contacts">Contacts validés</option>
                </select>
              </div>
              <input
                type="text"
                disabled={true}
                value={sharedPhone}
                className="w-full px-3 py-2.5 rounded-xl border border-white/5 bg-black/40 text-xs text-slate-300 cursor-not-allowed font-mono"
              />
              <p className="text-[10px] text-slate-500 italic">Modifiable instantanément dans la section Identité Visuelle.</p>
            </div>

            {/* Adresse mail principale (synchro Identité Visuelle) */}
            <div className="p-4 rounded-2xl border border-white/10 bg-black/20 space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1">
                  <Mail size={12} className="text-[#FF7A00]" /> Adresse mail principale (Synchro)
                </label>
                <span className="text-[10px] text-emerald-400 font-mono">Obligatoire</span>
              </div>
              <input
                type="email"
                disabled={true}
                value={sharedEmail}
                className="w-full px-3 py-2.5 rounded-xl border border-white/5 bg-black/40 text-xs text-slate-300 cursor-not-allowed font-mono"
              />
              <p className="text-[10px] text-slate-500 italic">Synchronisée en temps réel avec votre compte.</p>
            </div>
          </div>

          {/* Adresse mail secondaire facultative */}
          <div className="p-4 rounded-2xl border border-white/10 bg-black/20 space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1">
                <Mail size={12} className="text-[#00E5FF]" /> Adresse mail secondaire (Facultatif)
              </label>
              <select
                disabled={isLocked}
                value={emailVisiblity}
                onChange={(e) => setEmailVisiblity(e.target.value as any)}
                className="text-[10px] px-2 py-0.5 rounded border border-white/10 bg-black/40 text-slate-300 outline-none cursor-pointer"
              >
                <option value="public">Public</option>
                <option value="contacts">Contacts validés</option>
              </select>
            </div>
            <input
              type="email"
              disabled={isLocked}
              value={secondaryEmail}
              onChange={(e) => setSecondaryEmail(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border text-xs outline-none transition-all ${
                isLocked ? 'bg-black/10 border-white/5 text-slate-400 cursor-not-allowed' : 'bg-black/30 border-white/10 text-white focus:border-[#00E5FF]'
              }`}
            />
          </div>

          {!isLocked && (
            <div className="flex justify-end pt-2">
              <button
                onClick={handleSaveContacts}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)] flex items-center gap-2 cursor-pointer"
              >
                <CheckCircle size={16} /> Enregistrer & Verrouiller
              </button>
            </div>
          )}
        </div>
      )}

      {/* CONTENU ONGLET 2 : CARTE DE VISITE NUMÉRIQUE */}
      {activeTab === 'digitalcard' && (
        <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl animate-fadeIn shadow-2xl space-y-6 ${
          isDarkMode ? 'bg-[#0A1F44]/80 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900'
        }`}>
          <div className="text-center space-y-1">
            <h3 className="text-sm font-black uppercase tracking-wider text-[#00E5FF]">Mini-Carte de Visite Numérique</h3>
            <p className="text-xs text-slate-400">Aperçu interactif de votre badge de contact officiel Novakorax</p>
          </div>

          {/* Carte de visite style futuriste avec design textile animé */}
          <div className="relative max-w-sm mx-auto p-6 rounded-3xl border border-orange-500/40 bg-gradient-to-tr from-[#0A1F44] via-[#FF7A00]/30 to-[#00E5FF]/30 shadow-[0_0_30px_rgba(255,122,0,0.3)] overflow-hidden">
            <div className="absolute -right-10 -bottom-10 w-32 h-32 bg-[#00E5FF]/20 rounded-full blur-2xl pointer-events-none" />
            
            <div className="relative z-10 flex items-center space-x-4 mb-4">
              <div className="w-16 h-16 rounded-full p-1 bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] shadow-lg">
                <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-white font-black text-lg">
                  {firstName[0]}{lastName[0]}
                </div>
              </div>
              <div>
                <h4 className="text-base font-black tracking-wide text-white">{firstName} {lastName}</h4>
                <p className="text-[11px] text-[#00E5FF] font-semibold">{profileType === 'vendeur' ? '⭐ Vendeur Pro' : '🛡️ Client VIP'}</p>
                <p className="text-[10px] text-slate-300 font-mono">NOVAKORAX HUB</p>
              </div>
            </div>

            <div className="relative z-10 space-y-2 pt-2 border-t border-white/10 text-xs text-slate-200">
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-[#00E5FF]" />
                <span className="font-mono">{sharedPhone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-[#FF7A00]" />
                <span className="font-mono truncate">{sharedEmail}</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex justify-between items-center text-[10px] text-slate-400 font-mono">
              <span>NX-SECURE-ID</span>
              <span className="text-[#00E5FF]">scan.novakorax.com</span>
            </div>
          </div>

          {/* Options d'exportation */}
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={handleExportPDF}
              className="px-4 py-2.5 rounded-xl border border-[#00E5FF]/30 bg-[#00E5FF]/10 text-[#00E5FF] text-xs font-bold flex items-center gap-2 hover:bg-[#00E5FF]/20 transition-all cursor-pointer"
            >
              <FileText size={16} /> Exporter en PDF
            </button>
            <button
              onClick={handleExportPNG}
              className="px-4 py-2.5 rounded-xl border border-[#FF7A00]/30 bg-[#FF7A00]/10 text-[#FF7A00] text-xs font-bold flex items-center gap-2 hover:bg-[#FF7A00]/20 transition-all cursor-pointer"
            >
              <ImageIcon size={16} /> Exporter en PNG
            </button>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 3 : PARTAGE & NFC */}
      {activeTab === 'sharing' && (
        <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl animate-fadeIn shadow-2xl space-y-6 ${
          isDarkMode ? 'bg-[#0A1F44]/80 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900'
        }`}>
          <div className="text-center space-y-1">
            <h3 className="text-sm font-black uppercase tracking-wider text-[#00E5FF]">Partage Instantané & NFC</h3>
            <p className="text-xs text-slate-400">Diffusez vos coordonnées à vos contacts en un seul geste</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div 
              onClick={handleNfcTap}
              className="p-5 rounded-2xl border border-white/10 bg-black/30 flex flex-col items-center text-center space-y-3 cursor-pointer hover:border-[#00E5FF] hover:shadow-[0_0_20px_rgba(0,229,255,0.3)] transition-all group"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#00E5FF]/10 text-[#00E5FF] flex items-center justify-center group-hover:scale-110 transition-transform">
                <Smartphone size={22} />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase">Mode NFC (Tap & Share)</h4>
                <p className="text-[10px] text-slate-400 mt-1">Partage instantané par contact physique.</p>
              </div>
            </div>

            <div 
              onClick={handleShareBluetooth}
              className="p-5 rounded-2xl border border-white/10 bg-black/30 flex flex-col items-center text-center space-y-3 cursor-pointer hover:border-[#FF7A00] hover:shadow-[0_0_20px_rgba(255,122,0,0.3)] transition-all group"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#FF7A00]/10 text-[#FF7A00] flex items-center justify-center group-hover:scale-110 transition-transform">
                <Bluetooth size={22} />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase">Partage Bluetooth</h4>
                <p className="text-[10px] text-slate-400 mt-1">Détectez et envoyez à proximité.</p>
              </div>
            </div>

            <div 
              onClick={() => toast.success("QR Code de contact généré et affiché !")}
              className="p-5 rounded-2xl border border-white/10 bg-black/30 flex flex-col items-center text-center space-y-3 cursor-pointer hover:border-[#00E5FF] hover:shadow-[0_0_20px_rgba(0,229,255,0.3)] transition-all group"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#00E5FF]/10 text-[#00E5FF] flex items-center justify-center group-hover:scale-110 transition-transform">
                <QrCode size={22} />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase">Générer QR Code</h4>
                <p className="text-[10px] text-slate-400 mt-1">À flasher pour enregistrement direct.</p>
              </div>
            </div>
          </div>

          {/* Assistant IA KATH intégré pour le partage */}
          <div className="p-4 rounded-2xl border border-[#00E5FF]/30 bg-[#00E5FF]/5 space-y-2">
            <div className="flex items-center space-x-2 text-[#00E5FF]">
              <Bot size={16} />
              <h4 className="text-xs font-bold uppercase tracking-wider">Assistant IA KATH</h4>
            </div>
            <p className="text-[11px] text-slate-300 italic">
              « Recommandation : Envoyez votre fiche au format PDF pour un usage professionnel ou utilisez le Tap & Share NFC lors de vos événements streetwear en direct. »
            </p>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 4 : HISTORIQUE DE PARTAGE */}
      {activeTab === 'history' && (
        <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl animate-fadeIn shadow-2xl space-y-6 ${
          isDarkMode ? 'bg-[#0A1F44]/80 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900'
        }`}>
          <div className="flex justify-between items-center border-b pb-4 border-slate-500/20">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-[#00E5FF]">Historique de Partage</h3>
              <p className="text-xs text-slate-400">Suivi des transmissions de vos coordonnées</p>
            </div>
            <History size={18} className="text-slate-400" />
          </div>

          <div className="space-y-3">
            {[
              { recipient: 'Partenaire VIP (Atelier Paris)', method: 'PDF Stylisé', date: 'Aujourd’hui, 14:20', status: 'Consulté' },
              { recipient: 'Fournisseur Textile (Dakar)', method: 'Tap & Share NFC', date: 'Hier, 11:05', status: 'Enregistré' },
              { recipient: 'Communauté FHT Outreach', method: 'QR Code', date: '18 Juin 2026', status: 'Scanné' },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-3.5 rounded-xl border border-white/5 bg-black/20 text-xs">
                <div>
                  <p className="font-bold text-white">{item.recipient}</p>
                  <p className="text-[10px] text-slate-400">Méthode : {item.method} • {item.date}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/30">
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}