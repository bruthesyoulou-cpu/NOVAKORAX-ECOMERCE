'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Gift, Package, Sparkles, MessageSquare, Calendar, Heart, ShieldCheck, Check } from 'lucide-react';

type GiftModeProps = {
  isDarkMode: boolean;
};

export default function GiftMode({ isDarkMode }: GiftModeProps) {
  const [isGiftActive, setIsGiftActive] = useState(true);
  const [selectedWrapper, setSelectedWrapper] = useState<'luxury' | 'cyber' | 'romantic'>('luxury');
  const [giftMessage, setGiftMessage] = useState("Joyeux anniversaire ma princesse Dominique, ce cadeau t'est offert avec tout mon amour ! 💖");
  const [recipientName, setRecipientName] = useState('Dominique Kathleen');
  const [deliveryDate, setDeliveryDate] = useState('2026-09-15');

  const handleSaveGiftOptions = () => {
    toast.success("🎁 Options de mode cadeau configurées et enregistrées avec succès !");
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fadeIn pb-12 text-white">
      
      {/* En-tête du Mode Cadeau */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30">
            <Gift size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black uppercase tracking-wider">Mode Cadeau & Emballage Spécial</h3>
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-cyan-500/20 text-cyan-300 uppercase">
                Sur-mesure IA
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Transformez n'importe quel achat en une expérience mémorable avec emballage et message dédiés.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsGiftActive(!isGiftActive)}
          className={`px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            isGiftActive ? 'bg-[#00E5FF] text-slate-950 shadow-[0_0_15px_rgba(0,229,255,0.4)]' : 'bg-white/10 text-slate-300'
          }`}
        >
          {isGiftActive ? 'Mode Cadeau Actif ✓' : 'Activer le Mode Cadeau'}
        </button>
      </div>

      {isGiftActive && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* Sélection du style d'emballage */}
          <div className="p-6 md:p-8 rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl shadow-2xl space-y-4">
            <label className="text-xs font-bold uppercase text-[#00E5FF] tracking-wider">Choisissez le style d'emballage cadeau :</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { id: 'luxury', title: 'Édition Luxe Doré', desc: 'Papier mat noir et ruban satiné or, parfait pour les grandes occasions.' },
                { id: 'cyber', title: 'Cyberpunk Novakorax', desc: 'Design futuriste avec scellé holographique et certificat numérique.' },
                { id: 'romantic', title: 'Romantique & Cœurs', desc: 'Teintes douces, notes parfumées et design exclusif pour les amoureux.' },
              ].map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedWrapper(item.id as any)}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                    selectedWrapper === item.id ? 'bg-[#0E244E] border-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.3)]' : 'bg-white/5 border-white/10 hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-black text-white">{item.title}</h5>
                    {selectedWrapper === item.id && <Check size={16} className="text-[#00E5FF]" />}
                  </div>
                  <p className="text-[11px] text-slate-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Formulaire du message personnalisé et destinataire */}
          <div className="p-6 md:p-8 rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl shadow-2xl space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">Nom du destinataire du cadeau</label>
                <input 
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">Date de livraison souhaitée (Surprise)</label>
                <input 
                  type="date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-[#00E5FF]"
                />
              </div>

            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <MessageSquare size={14} className="text-[#FF7A00]" /> Message personnalisé (Imprimé sur une carte de vœux premium)
              </label>
              <textarea 
                rows={3}
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                className="w-full p-4 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-[#FF7A00]"
                placeholder="Rédigez votre message personnalisé..."
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={handleSaveGiftOptions}
                className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:opacity-90 transition-all flex items-center gap-2"
              >
                <Sparkles size={16} /> Valider les Options Cadeau →
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}