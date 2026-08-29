'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ArrowLeft, Store, LogOut } from "lucide-react";
import { useAuthSignOut } from '@/hooks/useAuthSignOut';
import VisualIdentityCard from '@/components/profile/VisualIdentityCard';
import ContactCard from '@/components/profile/ContactCard';
import HistoryHub from '@/components/profile/HistoryHub';
import PaymentFidelityHub from '@/components/profile/PaymentFidelityHub';
import SupportHub from '@/components/profile/SupportHub';
import DeliveryHub from '@/components/profile/DeliveryHub';
import AdvancedOptionsHub from '@/components/profile/AdvancedOptionsHub';
import ActivityHub from '@/components/profile/ActivityHub';
import AIIKathHub from '@/components/profile/AIIKathHub';
import {
  GlassIdentityIcon,
  GlassContactIcon,
  GlassHistoryIcon,
  GlassPaymentIcon,
  GlassSupportIcon,
  GlassDeliveryIcon,
  GlassAdvancedIcon,
  GlassActivityIcon,
  GlassAIIcon
} from '@/components/ui/icons/ProfileGlassmorphicIcons';

// Import du hook utilisateur Supabase / S3
import { useUserProfile } from '@/hooks/useUserProfile';

// Import du composant de déblocage dynamique de boutique et du switcher de mode
import HubVendeurCard from '@/components/HubVendeurCard';
import ShopManagementCard from '@/components/profile/ShopManagementCard';
import ProfileModeSwitcher from '@/components/navigation/ProfileModeSwitcher';

// Import du badge de confiance Korax & Karma
import KoraxKarmaBadge from '@/components/market/shared/KoraxKarmaBadge';
import SkeletonLoader from '@/components/ui/SkeletonLoader';

type ProfileHubProps = {
  isDarkMode: boolean;
  onBack: () => void;
};

export default function ProfileHub({ isDarkMode, onBack }: ProfileHubProps) {
  const { handleSignOut } = useAuthSignOut();
  const [activeSubProfile, setActiveSubProfile] = useState<number | null>(null);

  // État ajouté pour gérer l'affichage de la vue Hub Vendeur depuis le profil
  const [showVendorPortal, setShowVendorPortal] = useState<boolean>(false);

  // Hook Profil Utilisateur
  const { profile, updateProfile, uploadFileToS3, loading } = useUserProfile();
  // États partagés et synchronisés pour toute l'application
  const [sharedPhone, setSharedPhone] = useState<string>(profile?.phone || '+221 77 000 00 00');
  const [sharedEmail, setSharedEmail] = useState<string>(profile?.email || 'user@novakorax.com');
  const [firstName, setFirstName] = useState<string>(profile?.first_name || 'Utilisateur');
  const [lastName, setLastName] = useState<string>(profile?.last_name || 'Korax');
  const [profileType, setProfileType] = useState<'client' | 'vendeur'>(profile?.profile_type || 'client');

  // Nouveaux états synchronisés avec l'identité visuelle
  const [nickname, setNickname] = useState('Novakorax Prime');
  const [signature, setSignature] = useState('Construire l’empire du streetwear de luxe.');
  const [statusText, setStatusText] = useState<'En ligne' | 'Occupé' | 'Hors ligne'>('En ligne');
  const [coverType, setCoverType] = useState<'image' | 'video'>('image');
  const [avatarMode, setAvatarMode] = useState<'photo' | '3d'>('photo');
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [avatarImage, setAvatarImage] = useState<string | null>(null);

  // Synchronisation des états lorsque le profil Supabase est chargé
  useEffect(() => {
    if (profile) {
      if (profile.first_name) setFirstName(profile.first_name);
      if (profile.last_name) setLastName(profile.last_name);
      if (profile.email) setSharedEmail(profile.email);
      if (profile.phone) setSharedPhone(profile.phone);
      if (profile.profile_type) setProfileType(profile.profile_type);
      if (profile.nickname) setNickname(profile.nickname);
      if (profile.signature) setSignature(profile.signature);
      if (profile.status_text) setStatusText(profile.status_text as any);
      if (profile.cover_type) setCoverType(profile.cover_type);
      if (profile.avatar_mode) setAvatarMode(profile.avatar_mode);
      if (profile.cover_image) setCoverImage(profile.cover_image);
      if (profile.avatar_image) setAvatarImage(profile.avatar_image);
    }
  }, [profile]);


  // Fonction globale d'enregistrement du profil
  const handleSaveProfile = async () => {
    const res = await updateProfile({
      first_name: firstName,
      last_name: lastName,
      email: sharedEmail,
      phone: sharedPhone,
      profile_type: profileType,
      nickname: nickname,
      signature: signature,
      status_text: statusText,
      cover_type: coverType,
      avatar_mode: avatarMode
    });
    if (res.success) {
      toast.success("Modifications enregistrées en base de données.");
    }
  };

  const handleUploadCover = async (file: File) => {
    const res = await uploadFileToS3(file, 'covers');
    if (res.success && res.fileUrl) {
      setCoverImage(res.fileUrl);
      await updateProfile({ cover_image: res.fileUrl });
    }
    return res;
  };

  const handleUploadAvatar = async (file: File) => {
    const res = await uploadFileToS3(file, 'avatars');
    if (res.success && res.fileUrl) {
      setAvatarImage(res.fileUrl);
      await updateProfile({ avatar_image: res.fileUrl });
    }
    return res;
  };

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
          <ShopManagementCard isDarkMode={isDarkMode} />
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

            <div className="flex flex-wrap items-center gap-3">
              {/* Interrupteur discret de Bascule Mode Client 🔁 Mode Vendeur */}
              <ProfileModeSwitcher 
                currentMode={showVendorPortal ? 'vendeur' : 'client'} 
                onModeChange={(mode) => setShowVendorPortal(mode === 'vendeur')}
                isDarkMode={isDarkMode}
              />

              <button
                onClick={() => handleSignOut()}
                className="px-3.5 py-2.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 font-bold text-xs uppercase flex items-center gap-1.5 transition-all cursor-pointer"
                title="Déconnexion"
              >
                <LogOut size={15} /> Déconnexion
              </button>
            </div>
          </header>

          {/* Fiche de réputation résumée avec le Badge de confiance Korax */}
          <div className={`p-6 rounded-3xl border mb-6 flex flex-col md:flex-row items-center justify-between gap-6 backdrop-blur-xl ${
            isDarkMode ? 'bg-[#0E244E]/80 border-[#00E5FF]/20 text-white' : 'bg-white border-slate-200 text-slate-950 shadow-sm'
          }`}>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] p-0.5 animate-pulse shadow-md">
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center overflow-hidden">
                  {avatarImage ? (
                    <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: `url(${avatarImage})` }} />
                  ) : (
                    <span className="text-xl font-bold text-[#00E5FF]">{firstName.charAt(0)}{lastName.charAt(0)}</span>
                  )}
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black tracking-wide">{nickname}</h2>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold border ${
                    profileType === 'vendeur' ? 'bg-[#FF7A00]/20 text-[#FF7A00] border-[#FF7A00]/30' : 'bg-[#00E5FF]/20 text-[#00E5FF] border-[#00E5FF]/30'
                  }`}>
                    {profileType === 'vendeur' ? 'Vendeur Pro' : 'Acheteur VIP'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-medium">{firstName} {lastName} • {sharedEmail}</p>
                <p className="text-[11px] text-slate-300 italic">"{signature}"</p>
              </div>
            </div>
            
            <div className="flex-shrink-0 bg-black/30 p-2 rounded-2xl border border-white/5">
              <KoraxKarmaBadge 
                koraxScore={profile?.korax_score ?? 785} 
                karmaPoints={profile?.karma_solidaire ?? 285} 
                size={120} 
                interactive={true} 
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {loading ? (
              <SkeletonLoader variant="profile-card" count={9} />
            ) : (
              profileSections.map((section) => (
                <div
                  key={section.id}
                  onClick={() => {
                    setActiveSubProfile(section.id);
                    toast.success(`Ouverture de : ${section.title}`);
                  }}
                  className={`p-5 rounded-2xl border backdrop-blur-xl cursor-pointer transition-all duration-300 transform hover:scale-[1.03] ${
                    isDarkMode
                      ? 'bg-[#0A1F44]/60 border-white/10 hover:border-[var(--accent-primary)] hover:shadow-[0_0_20px_var(--accent-glow)]'
                      : 'bg-white/80 border-slate-200 hover:border-[var(--accent-primary)] hover:shadow-[0_0_20px_rgba(0,0,0,0.05)]'
                  }`}
                >
                  <div className="flex items-center space-x-3 mb-2">
                    {section.id === 1 && <GlassIdentityIcon size={36} className="flex-shrink-0" />}
                    {section.id === 2 && <GlassContactIcon size={36} className="flex-shrink-0" />}
                    {section.id === 3 && <GlassHistoryIcon size={36} className="flex-shrink-0" />}
                    {section.id === 4 && <GlassPaymentIcon size={36} className="flex-shrink-0" />}
                    {section.id === 5 && <GlassSupportIcon size={36} className="flex-shrink-0" />}
                    {section.id === 6 && <GlassDeliveryIcon size={36} className="flex-shrink-0" />}
                    {section.id === 7 && <GlassAdvancedIcon size={36} className="flex-shrink-0" />}
                    {section.id === 8 && <GlassActivityIcon size={36} className="flex-shrink-0" />}
                    {section.id === 9 && <GlassAIIcon size={36} className="flex-shrink-0" />}
                    <h4 className="text-xs font-bold uppercase tracking-wider">{section.title}</h4>
                  </div>
                  <p className={`text-[11px] leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    {section.desc}
                  </p>
                </div>
              ))
            )}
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
          coverImage={coverImage}
          setCoverImage={setCoverImage}
          avatarImage={avatarImage}
          setAvatarImage={setAvatarImage}
          onUploadCover={handleUploadCover}
          onUploadAvatar={handleUploadAvatar}
          nickname={nickname}
          setNickname={setNickname}
          signature={signature}
          setSignature={setSignature}
          statusText={statusText}
          setStatusText={setStatusText}
          coverType={coverType}
          setCoverType={setCoverType}
          avatarMode={avatarMode}
          setAvatarMode={setAvatarMode}
          onSave={handleSaveProfile}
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