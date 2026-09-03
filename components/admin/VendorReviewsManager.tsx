'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Star, ShieldCheck, ThumbsUp, MessageSquare, AlertCircle, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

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
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReviews = async () => {
    try {
      const { data, error } = await supabase
        .from('product_reviews')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (!error && data) {
        setReviews(data.map((item: any) => ({
          id: item.id,
          storeName: item.store_name || 'Novakorax Store',
          clientName: item.author_name || 'Client',
          rating: item.rating,
          comment: item.content,
          date: new Date(item.created_at).toLocaleDateString(),
          status: item.is_verified_buyer ? 'Vérifié' : 'Signalé'
        })));
      }
    } catch (err) {
      // fallback
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();

    const channel = supabase
      .channel('admin:reviews-cdc')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'product_reviews' }, (payload) => {
        toast.info("⭐ Télémétrie : Nouvel avis client détecté. Liste actualisée.");
        fetchReviews();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleModerateReview = async (id: string, newStatus: 'Vérifié' | 'Signalé') => {
    try {
      const { error } = await supabase
        .from('product_reviews')
        .update({ is_verified_buyer: newStatus === 'Vérifié' })
        .eq('id', id);

      if (!error) {
        toast.success(`🛡️ IA Master : Statut de l'avis mis à jour (${newStatus}).`);
        fetchReviews();
      }
    } catch (err) {
      // fallback
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/25 to-[#FF7A00]/25 text-amber-400 border border-amber-500/30">
            <Star size={28} className="fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Supervision des Notes & Avis</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 uppercase border border-amber-500/30">
                IA Master Modération 🛡️ + Temps Réel ⚡
              </span>
            </div>
            <p className="text-xs text-slate-400">Modération centralisée et analyse de réputation en temps réel.</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center p-8 text-slate-400 animate-pulse">Chargement des avis temps réel...</div>
        ) : reviews.length === 0 ? (
          <div className="text-center p-8 text-slate-400">Aucun avis trouvé.</div>
        ) : (
          reviews.map(review => (
            <div key={review.id} className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between hover:border-amber-400/30 transition-all group">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-3">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} className={i < review.rating ? "fill-current" : "text-white/20"} />
                    ))}
                  </div>
                  <span className="text-xs font-bold bg-black/40 px-2 py-1 rounded-lg text-white">{review.storeName}</span>
                  <span className="text-[10px] text-slate-400">{review.date}</span>
                </div>
                <p className="text-sm text-slate-300">"{review.comment}"</p>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">Par : <strong className="text-white">{review.clientName}</strong></span>
                  {review.status === 'Vérifié' ? (
                    <span className="flex items-center gap-1 text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full"><ShieldCheck size={12} /> Acheteur Vérifié</span>
                  ) : (
                    <span className="flex items-center gap-1 text-rose-400 bg-rose-400/10 px-2 py-0.5 rounded-full"><AlertCircle size={12} /> Non Vérifié</span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {review.status === 'Signalé' && (
                  <button onClick={() => handleModerateReview(review.id, 'Vérifié')} className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-all" title="Valider">
                    <CheckCircle2 size={18} />
                  </button>
                )}
                {review.status === 'Vérifié' && (
                  <button onClick={() => handleModerateReview(review.id, 'Signalé')} className="p-2 rounded-xl bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 transition-all" title="Signaler">
                    <AlertCircle size={18} />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}