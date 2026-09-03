'use client';

import React, { useState, useEffect } from 'react';
import { Star, ShieldCheck, Camera, ThumbsUp } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import SubmitReviewModal from './SubmitReviewModal';

type Review = {
  id: string;
  user_id: string;
  product_id: string;
  rating: number;
  title: string;
  content: string;
  has_photo: boolean;
  photo_url?: string;
  created_at: string;
  is_verified_buyer: boolean;
  author_name: string;
};

export default function ProductReviewsList({ productId, isDarkMode }: { productId: string; isDarkMode: boolean }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  const fetchReviews = async () => {
    try {
      const { data, error } = await supabase
        .from('product_reviews')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setReviews(data);
      }
    } catch (err) {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  return (
    <div className={`p-6 rounded-3xl border shadow-xl space-y-6 ${isDarkMode ? 'bg-[#0E244E]/60 border-white/10' : 'bg-white border-slate-200'}`}>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-black uppercase tracking-wider text-white">Avis Clients Vérifiés</h3>
          <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-400" /> Preuve sociale certifiée par IA
          </p>
        </div>
        <button 
          onClick={() => setIsSubmitModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:opacity-95 transition-all"
        >
          Donner mon avis (+15 Karma)
        </button>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="text-slate-400 text-sm animate-pulse">Chargement des avis...</div>
        ) : reviews.length === 0 ? (
          <div className="text-slate-400 text-sm">Aucun avis pour ce produit.</div>
        ) : (
          reviews.map(review => (
            <div key={review.id} className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} fill={i < review.rating ? 'currentColor' : 'none'} />
                    ))}
                  </div>
                  <h4 className="text-sm font-bold text-white">{review.title}</h4>
                </div>
                <span className="text-[10px] text-slate-500">{new Date(review.created_at).toLocaleDateString()}</span>
              </div>
              
              <p className="text-xs text-slate-300 leading-relaxed">{review.content}</p>

              <div className="flex items-center justify-between border-t border-white/10 pt-3 mt-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white">{review.author_name}</span>
                  {review.is_verified_buyer && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[9px] font-bold uppercase flex items-center gap-1">
                      <ShieldCheck size={10} /> Acheteur Vérifié
                    </span>
                  )}
                </div>
                <button className="text-[10px] text-slate-400 flex items-center gap-1 hover:text-white transition-colors">
                  <ThumbsUp size={12} /> Utile
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {isSubmitModalOpen && (
        <SubmitReviewModal 
          productId={productId} 
          isDarkMode={isDarkMode} 
          onClose={() => setIsSubmitModalOpen(false)} 
          onSuccess={() => {
            setIsSubmitModalOpen(false);
            fetchReviews();
          }}
        />
      )}
    </div>
  );
}
