'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Star, ShieldCheck, ThumbsUp, MessageSquare, AlertCircle, CheckCircle2 } from 'lucide-react';

type VendorReviewsManagerProps = {
  isDarkMode: boolean;
};

type Review = {
  id: string;
  storeName: string;
  clientName: string;
  rating: number;
  comment: string;
  date: string;
  status: 'Vérifié' | 'Signalé';
};

export default function VendorReviewsManager({ isDarkMode }: VendorReviewsManagerProps) {
  const [reviews, setReviews] = useState<Review[]>([
    { id: 'r1', storeName: 'Novakorax Official Store', clientName: 'Marc D.', rating: 5, comment: 'Superbe qualité de textile, livraison ultra rapide avec le livreur partenaire !', date: 'Aujourd hui', status: 'Vérifié' },
    { id: 'r2', storeName: 'Novakorax Official Store', clientName: 'Aïcha K.', rating: 4, comment: 'Très beau produit, conforme à la description AR/VR.', date: 'Hier', status: 'Vérifié' },
    { id: 'r3', storeName: 'Streetwear Hub Pro', clientName: 'Junior M.', rating: 2, comment: 'Retard de livraison constaté sur la commande.', date: 'Il y a 3 jours', status: 'Signalé' }
  ]);

  const handleModerateReview = (id: string, newStatus: 'Vérifié' | 'Signalé') => {
    setReviews(reviews.map(r => r.id === id ? { ...r, status: newStatus } : r));
    toast.success(`🛡️ IA Master : Statut de l'avis mis à jour (${newStatus}).`);
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/25 to-[#FF7A00]/25 text-amber-400 border border-amber-500/30">
            <Star size={28} className="fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Supervision des Notes & Avis Clients</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 uppercase border border-amber-500/30">
                IA Master Modération 🛡️
              </span>
            </div>
            <p className="text-xs text-slate-400">Contrôle global des retours clients sur l'ensemble des boutiques du Market.</p>
          </div>
        </div>

        <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
          Moyenne Globale : 4.6 / 5.0 ⭐
        </div>
      </div>

      {/* Liste des avis */}
      <div className="space-y-4">
        {reviews.map((r) => (
          <div key={r.id} className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-3">
                <span className="text-xs font-black uppercase tracking-wider text-[#00E5FF]">{r.storeName}</span>
                <span className="text-[10px] text-slate-400 font-mono">Par {r.clientName} ({r.date})</span>
                <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${r.status === 'Vérifié' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'}`}>
                  {r.status}
                </span>
              </div>
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={14} className={i < r.rating ? 'fill-current' : 'text-slate-600'} />
                ))}
              </div>
              <p className="text-xs text-slate-300 italic">"{r.comment}"</p>
            </div>

            <div className="flex items-center gap-2 self-end md:self-center">
              {r.status === 'Signalé' ? (
                <button onClick={() => handleModerateReview(r.id, 'Vérifié')} className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold cursor-pointer">
                  Valider l'avis
                </button>
              ) : (
                <button onClick={() => handleModerateReview(r.id, 'Signalé')} className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold cursor-pointer">
                  Signaler / Masquer
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}