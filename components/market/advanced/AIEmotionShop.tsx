'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Sparkles, Bot, Heart, Briefcase, Smile, Compass, ShoppingBag, ArrowRight } from 'lucide-react';

type AIEmotionShopProps = {
  isDarkMode: boolean;
  onAddToCart?: (item: { name: string; price: number; storeOrigin: string }) => void;
};

export default function AIEmotionShop({ isDarkMode, onAddToCart }: AIEmotionShopProps) {
  const [selectedEmotion, setSelectedEmotion] = useState<'romantic' | 'pro' | 'lifestyle' | 'chill'>('romantic');
  const [customPrompt, setCustomPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const emotionData = {
    romantic: {
      title: "Amour & Romantisme / Événement Spécial",
      desc: "Suggestions ciblées pour marquer les esprits de votre partenaire avec élégance.",
      recommendations: [
        { id: 'e-1', name: 'Pack Coffret Luxe & Rose', price: 45000, store: 'NOVAKORAX BOUTIQUE', image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80', vibe: 'Romantique & Délicat' },
        { id: 'e-2', name: 'Casquette Snapback Solaris', price: 18500, store: 'SOLARIS WEAR DAKAR', image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=600&q=80', vibe: 'Tendance Duo' }
      ]
    },
    pro: {
      title: "Productivité & Performance Pro",
      desc: "Équipements et licences certifiées pour booster vos projets et votre business.",
      recommendations: [
        { id: 'e-3', name: 'Licence App & Logiciel Pro', price: 15000, store: 'NOVAKORAX DIGITAL LABS', image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80', vibe: 'Haute Sécurité' },
        { id: 'e-4', name: 'Veste Bomber Urban Pro', price: 65000, store: 'DAKAR STREETWEAR LAB', image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80', vibe: 'Style Exécutif' }
      ]
    },
    lifestyle: {
      title: "Lifestyle Urbain & Créatif",
      desc: "Vêtements lourds et accessoires de rue pour créateurs et entrepreneurs de nuit.",
      recommendations: [
        { id: 'e-5', name: 'Hoodie Tactique Cyberpunk', price: 85000, store: 'DAKAR STREETWEAR LAB', image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=600&q=80', vibe: 'Cyberpunk Edition' }
      ]
    },
    chill: {
      title: "Détente & Confort Absolu",
      desc: "Articles axés sur la relaxation, la simplicité et le bien-être quotidien.",
      recommendations: [
        { id: 'e-6', name: 'Ensemble Loungewear Confort', price: 35000, store: 'SOLARIS WEAR DAKAR', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80', vibe: 'Détente Maximale' }
      ]
    }
  };

  const currentContext = emotionData[selectedEmotion];

  const handleAISearch = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      toast.success("✨ Assistant IA : Analyse contextuelle terminée, suggestions actualisées !");
    }, 1000);
  };

  const handleAdd = (item: { name: string; price: number; store: string }) => {
    if (onAddToCart) {
      onAddToCart({ name: item.name, price: item.price, storeOrigin: item.store });
    } else {
      toast.success(`✨ "${item.name}" ajouté au Panier IA !`);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fadeIn pb-12 text-white">
      
      {/* En-tête Assistant Shopping IA */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#FF7A00]/30' : 'bg-white border-[#FF7A00]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-[#00E5FF]/20 text-[#FF7A00] border border-[#FF7A00]/30">
            <Bot size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black uppercase tracking-wider">Assistant Shopping & IA Émotionnelle</h3>
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[#FF7A00]/20 text-[#FF7A00] uppercase">
                Gouvernance IA
              </span>
            </div>
            <p className="text-xs text-slate-400">
              L'IA analyse vos contextes et émotions pour recommander les produits parfaits.
            </p>
          </div>
        </div>
      </div>

      {/* Sélecteurs de Contexte / Humeur */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { id: 'romantic', label: 'Romantique', icon: Heart, color: 'text-rose-400' },
          { id: 'pro', label: 'Pro & Business', icon: Briefcase, color: 'text-[#00E5FF]' },
          { id: 'lifestyle', label: 'Lifestyle Urbain', icon: Compass, color: 'text-amber-400' },
          { id: 'chill', label: 'Détente', icon: Smile, color: 'text-emerald-400' },
        ].map((btn) => {
          const Icon = btn.icon;
          return (
            <button
              key={btn.id}
              onClick={() => setSelectedEmotion(btn.id as any)}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-2 ${
                selectedEmotion === btn.id 
                  ? 'bg-[#0E244E] border-[#FF7A00] shadow-[0_0_15px_rgba(255,122,0,0.3)]' 
                  : 'bg-black/80 border-white/10 text-slate-400 hover:border-white/30'
              }`}
            >
              <Icon size={20} className={btn.color} />
              <h5 className="text-xs font-black text-white">{btn.label}</h5>
            </button>
          );
        })}
      </div>

      {/* Input de Prompt Libre pour l'Assistant IA */}
      <div className="p-6 rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl shadow-xl space-y-3">
        <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles size={14} className="text-[#00E5FF]" /> Décrivez votre besoin précis à l'assistant IA :
        </label>
        <div className="flex gap-2">
          <input 
            type="text"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="Ex: Je cherche un cadeau unique pour l'anniversaire de ma partenaire..."
            className="w-full p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
          />
          <button
            onClick={handleAISearch}
            disabled={isGenerating}
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-md hover:opacity-90 transition-all shrink-0 flex items-center gap-1"
          >
            {isGenerating ? "Analyse..." : "Générer <3"}
          </button>
        </div>
      </div>

      {/* Résultats Recommandés par l'IA */}
      <div className="p-6 md:p-8 rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl shadow-2xl space-y-6">
        <div className="space-y-1">
          <h4 className="text-sm font-black text-white uppercase tracking-wider">{currentContext.title}</h4>
          <p className="text-xs text-slate-400">{currentContext.desc}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentContext.recommendations.map((item) => (
            <div key={item.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-4 group">
              <div className="flex items-center gap-3">
                <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover border border-white/10 shrink-0" />
                <div className="space-y-1">
                  <span className="text-[9px] font-mono font-bold text-[#00E5FF] uppercase bg-black/40 px-2 py-0.5 rounded">
                    {item.vibe}
                  </span>
                  <h5 className="text-xs font-black text-white">{item.name}</h5>
                  <p className="text-xs font-mono font-black text-[#FF7A00]">{item.price.toLocaleString()} FCFA</p>
                </div>
              </div>
              <button
                onClick={() => handleAdd(item)}
                className="p-3 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs shadow-md hover:opacity-90 transition-all cursor-pointer shrink-0"
              >
                <ShoppingBag size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}