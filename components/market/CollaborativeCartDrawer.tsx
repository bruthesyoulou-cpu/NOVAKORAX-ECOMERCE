'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { 
  ShoppingBag, 
  Users, 
  Share2, 
  Sparkles, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  Camera, 
  X, 
  Copy, 
  Check, 
  Heart, 
  Lock,
  QrCode,
  Fingerprint
} from 'lucide-react';
import { useCollaborativeCart, CartItem } from '@/hooks/useCollaborativeCart';
import { triggerNativeShare, playAppSound, triggerHaptic } from '@/lib/hardware/deviceBridge';
import FastBiometricCheckout from '@/components/checkout/FastBiometricCheckout';

interface CollaborativeCartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode?: boolean;
}

export default function CollaborativeCartDrawer({
  isOpen,
  onClose,
  isDarkMode = true,
}: CollaborativeCartDrawerProps) {
  const { cartState, createCartSession, joinCartSession, addItem, removeItem, leaveCartSession } = useCollaborativeCart('Moi');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [isFastCheckoutOpen, setIsFastCheckoutOpen] = useState(false);
  const [isVisualSearchLoading, setIsVisualSearchLoading] = useState(false);

  if (!isOpen) return null;

  const handleShareCart = async () => {
    triggerHaptic('light');
    if (!cartState.sessionCode) {
      await createCartSession();
    }

    const shareUrl = typeof window !== 'undefined' 
      ? `${window.location.origin}/market?cartSession=${cartState.sessionCode}` 
      : '';

    const shared = await triggerNativeShare({
      title: "Rejoins mon Panier Partagé Novakorax (-15% Réduction) !",
      text: `Ajoute tes articles avec moi sur Novakorax et bénéficie de -15% immédiat. Code : ${cartState.sessionCode}`,
      url: shareUrl,
    });

    if (!shared) {
      navigator.clipboard.writeText(cartState.sessionCode);
      setCopiedCode(true);
      toast.success(`Code ${cartState.sessionCode} copié dans le presse-papier !`);
      setTimeout(() => setCopiedCode(false), 2500);
    }
  };

  const handlePhotoSearchInCart = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsVisualSearchLoading(true);
    triggerHaptic('light');
    playAppSound('click', 0.2);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;
        const res = await fetch('/api/search/visual', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageBase64: base64 }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data.results && data.results.length > 0) {
            const bestMatch = data.results[0];
            addItem(bestMatch);
            toast.success(`✨ Article détecté par IA Vision et ajouté au panier : ${bestMatch.name}`);
          }
        }
        setIsVisualSearchLoading(false);
      };
      reader.readAsDataURL(file);
    } catch (_) {
      setIsVisualSearchLoading(false);
      toast.error("Échec de l'analyse d'image par l'IA Vision.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-lg h-full bg-[#080E1B] border-l border-[#00E5FF]/40 text-white flex flex-col shadow-2xl relative overflow-hidden">
        
        {/* Liseré haut standing */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#00E5FF] via-[#FF7A00] to-purple-500" />

        {/* En-tête du Panier Partagé */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between bg-black/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center text-slate-950 font-black shadow-lg">
              <ShoppingBag size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black uppercase tracking-wider">Panier Collaboratif & Live</h3>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30">
                  -15% Groupé
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono">
                {cartState.sessionCode ? `Session active : ${cartState.sessionCode}` : 'Session solo ou groupe'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Barre Sociale & Participants connectés en direct */}
        <div className="px-5 py-3 bg-black/60 border-b border-white/5 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Users size={15} className="text-[#00E5FF]" />
            <span className="font-bold text-slate-300">
              {cartState.participants.length} participant(s) en direct :
            </span>
            <div className="flex -space-x-1.5">
              {cartState.participants.map((p, idx) => (
                <div 
                  key={idx} 
                  className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#00E5FF] to-blue-600 border border-slate-900 flex items-center justify-center text-[10px] font-bold text-slate-950 shadow"
                  title={p.name}
                >
                  {p.name.charAt(0).toUpperCase()}
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={handleShareCart}
            className="px-3 py-1.5 rounded-xl bg-[#00E5FF]/20 hover:bg-[#00E5FF]/30 border border-[#00E5FF]/40 text-[#00E5FF] text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Share2 size={12} />
            <span>Inviter des amis</span>
          </button>
        </div>

        {/* Espace Recherche Visuelle Rapide dans le Panier */}
        <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <Sparkles size={14} className="text-[#FF7A00]" />
            <span className="text-[11px]">Ajouter par photo (IA Vision) :</span>
          </div>
          <label className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 cursor-pointer flex items-center gap-1.5 transition-all">
            <Camera size={13} className="text-[#00E5FF]" />
            <span>{isVisualSearchLoading ? 'Analyse...' : 'Scanner photo'}</span>
            <input 
              type="file" 
              accept="image/*" 
              capture="environment" 
              onChange={handlePhotoSearchInCart} 
              className="hidden" 
            />
          </label>
        </div>

        {/* Liste des Articles du Panier */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {cartState.items.map((item) => (
            <div 
              key={item.id}
              className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#00E5FF]/30 transition-all flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-3">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="w-12 h-12 rounded-xl object-cover border border-white/10" />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 font-bold">
                    NKX
                  </div>
                )}
                <div className="space-y-0.5">
                  <h4 className="font-bold text-white line-clamp-1">{item.name}</h4>
                  <p className="text-[#FF7A00] font-mono font-bold">
                    {(item.price * item.quantity).toLocaleString()} FCFA
                  </p>
                  <p className="text-[9px] text-slate-400 font-mono">
                    Ajouté par <span className="text-[#00E5FF]">{item.addedBy}</span> • Taille {item.size}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-slate-300 font-bold px-2">x{item.quantity}</span>
                <button
                  onClick={() => removeItem(item.id)}
                  className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-all cursor-pointer"
                  title="Retirer"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}

          {cartState.items.length === 0 && (
            <div className="py-16 text-center text-slate-400 text-xs font-mono space-y-3">
              <ShoppingBag size={36} className="mx-auto text-slate-600 animate-pulse" />
              <p>Votre panier collaboratif est vide.</p>
              <p className="text-[10px] text-[#00E5FF]">Ajoutez des articles du catalogue ou invitez vos amis pour activer les -15% !</p>
            </div>
          )}
        </div>

        {/* Pied de Panier & Déclencheur 1-Tap Fast Checkout */}
        <div className="p-5 border-t border-white/10 bg-black/60 space-y-4">
          <div className="space-y-1.5 text-xs font-mono">
            <div className="flex items-center justify-between text-slate-400">
              <span>Sous-total brut :</span>
              <span>{cartState.totalAmount.toLocaleString()} FCFA</span>
            </div>

            <div className="flex items-center justify-between text-[#00E5FF] font-bold">
              <span>Réduction Groupe (-15%) :</span>
              <span>-{Math.round(cartState.totalAmount * 0.15).toLocaleString()} FCFA</span>
            </div>

            <div className="flex items-center justify-between text-emerald-400 text-[10px]">
              <span className="flex items-center gap-1"><Heart size={10} /> Impact FHT Solidaire (3%) :</span>
              <span>+{cartState.fhtRoyalty.toLocaleString()} FCFA</span>
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-sm sm:text-base font-black text-white">
              <span>Total Final Séquestre :</span>
              <span className="text-[#FF7A00]">{cartState.finalAmount.toLocaleString()} FCFA</span>
            </div>
          </div>

          <button
            onClick={() => setIsFastCheckoutOpen(true)}
            disabled={cartState.items.length === 0}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#00E5FF] via-[#FF7A00] to-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_30px_rgba(0,229,255,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2.5 disabled:opacity-50 border border-white/20"
          >
            <Fingerprint size={18} />
            <span>Valider la Commande Groupée (1-Tap)</span>
          </button>
        </div>

      </div>

      {/* Modale Fast Checkout 1-Tap intégrée */}
      <FastBiometricCheckout
        isOpen={isFastCheckoutOpen}
        onClose={() => setIsFastCheckoutOpen(false)}
        productName={cartState.title}
        price={cartState.totalAmount}
        hasGroupDiscount={true}
        onSuccess={() => {
          toast.success("🎉 Commande groupée validée sous séquestre !");
          onClose();
        }}
      />
    </div>
  );
}
