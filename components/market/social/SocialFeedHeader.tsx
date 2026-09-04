'use client';

import React from 'react';
import { Plus, Video } from 'lucide-react';

export default function SocialFeedHeader({ onOpenPublishModal }: { onOpenPublishModal: () => void }) {
  return (
    <div className="flex items-center justify-between p-4 bg-black/40 border border-[#00E5FF]/20 rounded-3xl mb-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-[#00E5FF]/10 flex items-center justify-center border border-[#00E5FF]/30">
          <Video className="text-[#00E5FF]" size={20} />
        </div>
        <div>
          <h2 className="text-white font-black uppercase tracking-widest text-lg">Novakorax Social</h2>
          <p className="text-xs text-slate-400">Le fil d'actualité en temps réel</p>
        </div>
      </div>
      
      <button 
        onClick={onOpenPublishModal}
        className="px-6 py-3 rounded-full bg-[#00E5FF]/20 text-[#00E5FF] font-black uppercase text-xs tracking-widest border border-[#00E5FF]/40 hover:bg-[#00E5FF]/30 transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(0,229,255,0.2)]"
      >
        <Plus size={16} /> Publier un Média / Live
      </button>
    </div>
  );
}
