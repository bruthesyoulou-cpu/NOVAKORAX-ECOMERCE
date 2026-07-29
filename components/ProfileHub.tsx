'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ArrowLeft, Store } from "lucide-react";
import VisualIdentityCard from '@/components/profile/VisualIdentityCard';
import ContactCard from '@/components/profile/ContactCard';
import HistoryHub from '@/components/profile/HistoryHub';
import PaymentFidelityHub from '@/components/profile/PaymentFidelityHub';
import SupportHub from '@/components/profile/SupportHub';
import DeliveryHub from '@/components/profile/DeliveryHub';
import AdvancedOptionsHub from '@/components/profile/AdvancedOptionsHub';
import ActivityHub from '@/components/profile/ActivityHub';
import AIIKathHub from '@/components/profile/AIIKathHub';

// Import de la Card Hub Vendeur pour lier le profil au statut vendeur
import HubVendeurCard from '@/components/HubVendeurCard';

type ProfileHubProps = {
  isDarkMode: boolean;
  onBack: () => void;
};

export default function ProfileHub({ isDarkMode, onBack }: ProfileHubProps) {
  const [activeSubProfile, setActiveSubProfile] = useState<number | null>(null);

  // État ajouté pour gérer l'affichage de la vue Hub Vendeur depuis le profil
  const [showVendorPortal, setShowVendorPortal] = useState<boolean>(false);

  // États partagés et synchronisés pour toute l'application
  const [sharedPhone, setSharedPhone] = useState<string>('+221 77 000 00 00');
  const [sharedEmail, setSharedEmail] = useState<string>('bruthes.myguel@novakorax.com');
  const [firstName, setFirstName] = useState<string>('Bruthes');
  const [lastName, setLastName] = useState<string>('Myguel');
  const [profileType, setProfileType] = useState<'client' | 'vendeur'>('client');

  const profileSections = [
    { id: 1, title: '1. Identité Visuelle', icon: '🎨', desc: 'Avatar, bannières et personnalisation visuelle du compte.' },
    { id: 2, title: '2. Coordonnées', icon: '📞', desc: 'Numéro de téléphone, e-mail principal et canaux de contact.' },
    { id: 3, title: '3. Historiques', icon: '📜', desc: 'Journal des connexions, activités récentes et transactions.' },
    { id: 4, title: '4. Paiement & Fidélité', icon: '💳', desc: 'Cartes enregistrées, portefeuilles et points de fidélité Novakorax.' },
    { id: 5, title: '5. Support', icon: '🛟', desc: 'Assistance technique, tickets ouverts et FAQ interactive.' },
    { id: 6, title: '6. Adresse de livraison', icon: '📍', desc: 'Adresses enregistrées pour vos commandes streetwear & market.' },
    { id: 7, title: '7. Options avancées', icon: '⚙️', desc: 'Sécurité multi-canal (facial, gestuel, empreinte) et API.' },
    { id: 8, title: '8. Activité', icon: '📊', desc: 'Statistiques d’utilisation et performances sur la plateforme.' },
    { id: 9, title: '9. IA KATH', icon: '🤖', desc: 'Votre assistante intelligente dédiée pour vous guider en direct.' },
  ];

  return (
    <div className="space-y-6">
      
      {showVendorPortal ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setShowVendorPortal(false)}
              className="px-4 py-2 rounded-xl border border-cyan-500/30 bg-cyan-950/20 text-[#00E5FF] text-xs font-bold flex items-center gap-2 hover:bg-cyan-950/40 transition-all cursor-pointer"
            >
              <ArrowLeft size={16} /> Retour au Profil Client
            </button>
            <span className="text-xs font-semibold text-[#00E5FF]">Basculement Profil Vendeur Actif</span>
          </div>
          <HubVendeurCard isDarkMode={isDarkMode} />
        </div>
      ) : activeSubProfile === null ? (
        <>
          <header className="mb-10 border-b border-orange-900/50 pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-4">
              <button 
                onClick={onBack}
                className="group flex items-center justify-center w-10 h-10 rounded-full border border-orange-500/20 text-orange-500 hover:border-orange-500 hover:bg-orange-500/10 transition-all duration-300 hover:scale-110 cursor-pointer"
                title="Retour au Dashboard"
              >
                <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform duration-300" />
              </button>
              <h1 className="text-2xl md:text-3xl font-bold tracking-widest text-orange-500">MON PROFIL</h1>
            </div>

            {/* Bouton de liaison directe vers le Hub Vendeur (Basculement Client <-> Vendeur) */}
            <button
              onClick={() => {
                setShowVendorPortal(true);
                toast.success("Passage au Hub Vendeur Pro depuis votre profil.");
              }}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:opacity-90 transition-all cursor-pointer"
            >
              <Store size={16} /> Basculer vers le Hub Vendeur
            </button>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {profileSections.map((section) => (
              <div
                key={section.id}
                onClick={() => {
                  setActiveSubProfile(section.id);
                  toast.success(`Ouverture de : ${section.title}`);
                }}
                className={`p-5 rounded-2xl border backdrop-blur-xl cursor-pointer transition-all duration-300 transform hover:scale-[1.03] ${
                  isDarkMode
                    ? 'bg-[#0A1F44]/60 border-white/10 hover:border-[#00E5FF]'
                    : 'bg-white/80 border-slate-200 hover:border-[#00E5FF]'
                }`}
              >
                <div className="flex items-center space-x-3 mb-2">
                  <span className="text-xl">{section.icon}</span>
                  <h4 className="text-xs font-bold uppercase tracking-wider">{section.title}</h4>
                </div>
                <p className={`text-[11px] leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  {section.desc}
                </p>
              </div>
            ))}
          </div>
        </>
      ) : null}

      {/* Affichage de la Card 1 */}
      {activeSubProfile === 1 && (
        <VisualIdentityCard 
          isDarkMode={isDarkMode} 
          onBack={() => setActiveSubProfile(null)}
          phone={sharedPhone}
          setPhone={setSharedPhone}
          email={sharedEmail}
          setEmail={setSharedEmail}
          firstName={firstName}
          setFirstName={setFirstName}
          lastName={lastName}
          setLastName={setLastName}
          profileType={profileType}
          setProfileType={setProfileType}
        />
      )}

      {/* Affichage de la Card 2 */}
      {activeSubProfile === 2 && (
        <ContactCard 
          isDarkMode={isDarkMode} 
          onBack={() => setActiveSubProfile(null)}
          sharedPhone={sharedPhone}
          sharedEmail={sharedEmail}
          firstName={firstName}
          lastName={lastName}
          profileType={profileType}
        />
      )}

      {/* Affichage de la Card 3 : Hub Historique & Activité */}
      {activeSubProfile === 3 && (
        <HistoryHub 
          isDarkMode={isDarkMode} 
          onBack={() => setActiveSubProfile(null)} 
          onNavigateToSection={(sectionId) => setActiveSubProfile(sectionId)}
        />
      )}

      {/* Affichage de la Card 4 : Paiement & Fidélité */}
      {activeSubProfile === 4 && (
        <PaymentFidelityHub 
          isDarkMode={isDarkMode} 
          onBack={() => setActiveSubProfile(null)} 
          onNavigateToSection={(sectionId) => setActiveSubProfile(sectionId)}
        />
      )}

      {/* Affichage de la Card 5 : Support & Assistance */}
      {activeSubProfile === 5 && (
        <SupportHub 
          isDarkMode={isDarkMode} 
          onBack={() => setActiveSubProfile(null)} 
          onNavigateToSection={(sectionId) => setActiveSubProfile(sectionId)}
        />
      )}

      {/* Affichage de la Card 6 : Adresse de livraison */}
      {activeSubProfile === 6 && (
        <DeliveryHub 
          isDarkMode={isDarkMode} 
          onBack={() => setActiveSubProfile(null)} 
          onNavigateToSection={(sectionId) => setActiveSubProfile(sectionId)}
        />
      )}

      {/* Affichage de la Card 7 : Options avancées & Sécurité */}
      {activeSubProfile === 7 && (
        <AdvancedOptionsHub 
          isDarkMode={isDarkMode} 
          onBack={() => setActiveSubProfile(null)} 
          onNavigateToSection={(sectionId) => setActiveSubProfile(sectionId)}
        />
      )}

      {/* Affichage de la Card 8 : Activité & Performances */}
      {activeSubProfile === 8 && (
        <ActivityHub 
          isDarkMode={isDarkMode} 
          onBack={() => setActiveSubProfile(null)} 
          onNavigateToSection={(sectionId) => setActiveSubProfile(sectionId)}
        />
      )}

      {/* Affichage de la Card 9 : IA KATH */}
      {activeSubProfile === 9 && (
        <AIIKathHub 
          isDarkMode={isDarkMode} 
          onBack={() => setActiveSubProfile(null)} 
          onNavigateToSection={(sectionId) => setActiveSubProfile(sectionId)}
        />
      )}

      {activeSubProfile !== null && activeSubProfile !== 1 && activeSubProfile !== 2 && activeSubProfile !== 3 && activeSubProfile !== 4 && activeSubProfile !== 5 && activeSubProfile !== 6 && activeSubProfile !== 7 && activeSubProfile !== 8 && activeSubProfile !== 9 && (
        <div className={`p-6 rounded-3xl border backdrop-blur-xl animate-fadeIn shadow-2xl ${
          isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
        }`}>
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#00E5FF]">
              Détails : {profileSections.find(s => s.id === activeSubProfile)?.title}
            </h3>
            <button 
              onClick={() => setActiveSubProfile(null)}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              ✕ Fermer
            </button>
          </div>
          <p className="text-xs text-slate-300">
            Module interactif raccordé et synchronisé avec l'IA KATH et le système de Novakorax.
          </p>
        </div>
      )}
    </div>
  );
}