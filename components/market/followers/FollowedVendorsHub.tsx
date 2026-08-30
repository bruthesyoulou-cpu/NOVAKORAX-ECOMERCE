'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Store, Bell, Star, ArrowRight, ShieldCheck, Heart } from 'lucide-react';
import VendorFollowButton from './VendorFollowButton';

type FollowedVendorsHubProps = {
  isDarkMode: boolean;
};

export default function FollowedVendorsHub({ isDarkMode }: FollowedVendorsHubProps) {
  const [followedList, setFollowedList] = useState([
    { id: 1, name: 'CyberStreet Wear', category: 'Streetwear & Hoodies', followersCount: '1.2k', rating: '4.9', isVip: true },
    { id: 2, name: 'Novakorax Official Flagship', category: 'Collections Officielles', followersCount: '3.4k', rating: '5.0', isVip: false },
  ]);

  return (
    <div className={`p-4 sm:p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 w-full overflow-hidden ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shrink-0">
            <Store size={22} />
          </div>
          <div>
            <h3 className="text-sm sm:text-base md:text-lg font-black uppercase tracking-wider">Mes Boutiques Suivies</h3>
            <p className="text-xs text-slate-400">Restez alerté en temps réel des nouveautés et drops exclusifs de vos créateurs favoris.</p>
          </div>
        </div>
        <span className="text-xs font-mono px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shrink-0 self-start sm:self-auto">
          IA Market Sync Active
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        {followedList.map((vendor) => (
          <div key={vendor.id} className="p-5 rounded-2xl bg-black/20 border border-white/10 space-y-4 flex flex-col justify-between min-w-0 overflow-hidden">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h4 className="text-sm font-black text-cyan-300 truncate">{vendor.name}</h4>
                <p className="text-[11px] text-slate-400 truncate">{vendor.category}</p>
              </div>
              <div className="flex items-center gap-1 bg-amber-500/10 px-2 py-1 rounded-lg border border-amber-500/30 text-amber-400 text-xs font-bold shrink-0">
                <Star size={12} className="fill-current" />
                <span>{vendor.rating}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/5 gap-2">
              <span className="text-[10px] text-slate-400 font-mono truncate">👥 {vendor.followersCount} abonnés</span>
              <VendorFollowButton {...({ vendorName: vendor.name, isDarkMode } as any)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}