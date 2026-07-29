'use client';

import { useState } from 'react';
import SocialFeedHub from './SocialFeedHub';
import MediaUploaderModal from './MediaUploaderModal';
import SocialAnalyticsAI from './SocialAnalyticsAI';
import { Sparkles, BarChart3, Plus, Radio, Layers } from 'lucide-react';

type SocialHubProps = {
  isDarkMode: boolean;
  vendorPlan?: 'basic' | 'pro' | 'premium';
  onAddToCart?: (item: { name: string; price: number; storeOrigin: string }) => void;
};

export default function SocialHub({ isDarkMode, vendorPlan = 'pro', onAddToCart }: SocialHubProps) {
  const [activeTab, setActiveTab] = useState<'feed' | 'analytics'>('feed');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      
      {/* Barre de navigation principale du Hub Social & Achat Direct */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-2 rounded-2xl bg-black/40 border border-white/10 backdrop-blur-xl">
        
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab('feed')}
            className={`py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'feed' ? 'bg-[#FF7A00] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white bg-white/5'
            }`}
          >
            <Layers size={14} /> Fil Social & Formats
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'analytics' ? 'bg-[#00E5FF] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white bg-white/5'
            }`}
          >
            <BarChart3 size={14} /> Social Analytics & IA
          </button>
        </div>

        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-md flex items-center gap-1.5 hover:opacity-90 transition-all"
        >
          <Plus size={14} /> Publier un Média
        </button>

      </div>

      {/* Affichage du contenu actif */}
      <div className="pt-2">
        {activeTab === 'feed' && (
          <SocialFeedHub 
            isDarkMode={isDarkMode} 
            vendorPlan={vendorPlan} 
            onAddToCart={onAddToCart} 
          />
        )}

        {activeTab === 'analytics' && (
          <SocialAnalyticsAI 
            isDarkMode={isDarkMode} 
            vendorPlan={vendorPlan} 
          />
        )}
      </div>

      {/* Modale d'upload globale */}
      <MediaUploaderModal 
        isDarkMode={isDarkMode} 
        isOpen={isUploadModalOpen} 
        onClose={() => setIsUploadModalOpen(false)} 
        vendorPlan={vendorPlan} 
      />

    </div>
  );
}