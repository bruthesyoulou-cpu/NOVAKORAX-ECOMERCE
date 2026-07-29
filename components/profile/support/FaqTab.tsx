'use client';

import { useState } from 'react';
import { HelpCircle, Search, ChevronDown, Sparkles } from 'lucide-react';

type FaqTabProps = {
  isDarkMode: boolean;
};

export default function FaqTab({ isDarkMode }: FaqTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqItems = [
    {
      question: "Comment configurer mon abonnement Vendeur Pro sur la boutique Novakorax ?",
      answer: "Rendez-vous dans la section Paiement & Fidélité de votre profil, puis sélectionnez l'onglet 'Abonnements & Souscriptions' pour activer ou renouveler votre pack."
    },
    {
      question: "Quels sont les délais de livraison pour les commandes streetwear ?",
      answer: "Les livraisons standard prennent entre 3 à 5 jours ouvrés, tandis que la livraison express (disponible pour les membres Platine) est effectuée en moins de 48 heures."
    },
    {
      question: "Comment utiliser mes points de fidélité pour obtenir une réduction ?",
      answer: "Lors du passage de votre commande sur le market, vos points cumulés sont automatiquement reconnus et convertibles en réduction directement sur le panier."
    },
    {
      question: "Comment contacter un agent humain en cas de litige sur un paiement ?",
      answer: "Vous pouvez basculer sur l'onglet 'Assistance Technique' pour demander l'intervention immédiate d'un agent ou ouvrir un nouveau ticket dans l'onglet dédié."
    }
  ];

  const filteredFaq = faqItems.filter(item => 
    item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Suggestions IA KATH & Recherche */}
      <div className={`p-6 rounded-3xl border backdrop-blur-xl space-y-4 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <HelpCircle size={18} /> Foire Aux Questions (FAQ)
          </h3>
          <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <Sparkles size={12} className="text-[#FF7A00]" /> Suggestions IA basées sur votre profil
          </span>
        </div>

        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher une question fréquente..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none font-mono"
          />
        </div>
      </div>

      {/* Liste FAQ Accordéon */}
      <div className="space-y-3">
        {filteredFaq.map((item, index) => {
          const isOpen = openIndex === index;
          return (
            <div 
              key={index}
              className={`rounded-2xl border backdrop-blur-xl overflow-hidden transition-all ${
                isDarkMode ? 'bg-black/40 border-white/10' : 'bg-white border-slate-200'
              }`}
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="w-full p-5 flex justify-between items-center text-left cursor-pointer hover:bg-white/5 transition-all"
              >
                <h4 className="text-sm font-bold pr-4">{item.question}</h4>
                <ChevronDown size={18} className={`text-[#00E5FF] transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-0 text-xs text-slate-300 leading-relaxed border-t border-white/10 mt-2 pt-4">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
        {filteredFaq.length === 0 && (
          <p className="text-xs text-slate-400 italic text-center py-6">Aucune réponse ne correspond à votre recherche.</p>
        )}
      </div>

    </div>
  );
}