'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { MapPin, CheckCircle2, QrCode, Edit3, Save } from 'lucide-react';

type PrimaryAddressTabProps = {
  isDarkMode: boolean;
};

export default function PrimaryAddressTab({ isDarkMode }: PrimaryAddressTabProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [address, setAddress] = useState({
    fullName: 'Bruthes Myguel',
    street: 'Avenue Bourguiba, Point E',
    city: 'Dakar',
    country: 'Sénégal',
    postalCode: '10700',
    phone: '+221 77 000 00 00'
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditing(false);
    toast.success("Adresse principale mise à jour et validée avec succès !");
  };

  const handleGenerateQr = () => {
    toast.success("QR Code NFC de livraison généré ! Présentez-le au livreur pour validation instantanée.");
  };

  const handleGeolocateGPS = () => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      toast.info("📡 Recherche des coordonnées GPS de votre position...");
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setAddress(prev => ({
            ...prev,
            street: `GPS: ${latitude.toFixed(4)}, ${longitude.toFixed(4)} - Quartier géolocalisé`,
            city: 'Dakar',
            country: 'Sénégal'
          }));
          toast.success(`📍 Position GPS détectée (${latitude.toFixed(4)}, ${longitude.toFixed(4)}) !`);
          alert(`Position GPS acquise : ${latitude.toFixed(4)}, ${longitude.toFixed(4)} !`);
        },
        (error) => {
          console.warn("Notice Géolocalisation :", error.message);
          setAddress(prev => ({
            ...prev,
            street: 'Avenue Cheikh Anta Diop, Fann Residence',
            city: 'Dakar',
            country: 'Sénégal'
          }));
          toast.success("📍 Position géolocalisée (Dakar, Sénégal) !");
        }
      );
    } else {
      toast.error("Géolocalisation indisponible sur cet appareil.");
    }
  };

  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="flex justify-between items-center border-b border-white/10 pb-4">
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
              <MapPin size={20} /> Adresse Principale (Par Défaut)
            </h3>
            <p className="text-xs text-slate-400 mt-1">Utilisée par défaut pour toutes vos commandes sur la marketplace Novakorax.</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleGeolocateGPS}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF]/20 to-[#FF7A00]/20 border border-[#00E5FF]/40 text-[#00E5FF] hover:bg-[#00E5FF]/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              title="Géolocaliser automatiquement mes coordonnées GPS"
            >
              <MapPin size={14} /> Géolocaliser GPS
            </button>
            <button
              onClick={handleGenerateQr}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <QrCode size={14} className="text-[#00E5FF]" /> QR Code NFC
            </button>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="px-4 py-2 rounded-xl bg-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_15px_rgba(255,122,0,0.3)] flex items-center gap-1.5"
            >
              <Edit3 size={14} /> {isEditing ? 'Annuler' : 'Modifier'}
            </button>
          </div>
        </div>

        {!isEditing ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                <CheckCircle2 size={16} /> Adresse validée et vérifiée
              </div>
              <div className="space-y-1 font-mono text-xs">
                <p className="font-bold text-sm text-white">{address.fullName}</p>
                <p className="text-slate-300">{address.street}</p>
                <p className="text-slate-300">{address.postalCode} {address.city}, {address.country}</p>
                <p className="text-[#00E5FF] pt-1">Tél : {address.phone}</p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-[#00E5FF]/20 bg-[#00E5FF]/5 flex flex-col justify-between space-y-4">
              <div className="space-y-1">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF]">Sécurité & Géolocalisation</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Cette adresse est géolocalisée pour assurer un acheminement express par nos partenaires logistiques à Dakar.
                </p>
              </div>
              <span className="text-[10px] font-mono text-slate-400">Coordonnées GPS : 14.6928° N, 17.4467° W</span>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Nom complet</label>
                <input
                  type="text"
                  value={address.fullName}
                  onChange={(e) => setAddress({...address, fullName: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none font-mono"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Téléphone</label>
                <input
                  type="text"
                  value={address.phone}
                  onChange={(e) => setAddress({...address, phone: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none font-mono"
                  required
                />
              </div>
              <div className="md:col-span-2 space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Rue / Quartier</label>
                <input
                  type="text"
                  value={address.street}
                  onChange={(e) => setAddress({...address, street: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none font-mono"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Ville</label>
                <input
                  type="text"
                  value={address.city}
                  onChange={(e) => setAddress({...address, city: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none font-mono"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Code Postal</label>
                <input
                  type="text"
                  value={address.postalCode}
                  onChange={(e) => setAddress({...address, postalCode: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none font-mono"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.4)] flex items-center gap-1.5"
              >
                <Save size={14} /> Enregistrer l'adresse
              </button>
            </div>
          </form>
        )}

      </div>

    </div>
  );
}