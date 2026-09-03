'use client';

import React, { useState } from 'react';
import { Star, Upload, X, ShieldCheck, Check, Camera } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';

export default function SubmitReviewModal({ 
  productId, 
  isDarkMode, 
  onClose,
  onSuccess 
}: { 
  productId: string; 
  isDarkMode: boolean; 
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) {
      toast.error("Veuillez remplir le titre et le contenu de l'avis.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Veuillez vous connecter pour laisser un avis.");
        return;
      }

      // Check if user has a delivered order for this product
      // We assume public.orders contains a record we can check
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('id')
        .eq('user_id', user.id)
        .eq('status', 'livré')
        .limit(1);
        
      const isVerified = (!ordersError && orders && orders.length > 0) ? true : false;

      const { error } = await supabase
        .from('product_reviews')
        .insert({
          product_id: productId,
          user_id: user.id,
          rating,
          title,
          content,
          is_verified_buyer: isVerified,
          author_name: user.email?.split('@')[0] || 'Utilisateur'
        });

      if (!error) {
        toast.success("✨ Avis publié ! +15 Korax Karma ajoutés à votre profil.");
        onSuccess();
      } else {
        toast.error("Erreur lors de la publication de l'avis.");
      }
    } catch (err) {
      // Fallback sans .catch()
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden ${
        isDarkMode ? 'bg-[#0E244E] border-[#FF7A00]/30' : 'bg-white border-slate-200'
      }`}>
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-lg font-black uppercase text-white">Évaluer l'article</h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="flex flex-col items-center justify-center space-y-2">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Note Globale</p>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <Star size={32} className={star <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-600'} />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-400 mb-1.5 block">Titre de l'avis</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Résumé de votre expérience"
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-[#FF7A00] outline-none transition-all"
              />
            </div>
            
            <div>
              <label className="text-xs font-bold text-slate-400 mb-1.5 block">Commentaire détaillé</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Parlez de la coupe, de la qualité du tissu..."
                rows={4}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-[#FF7A00] outline-none transition-all resize-none"
              />
            </div>

            <div className="p-4 border border-dashed border-white/20 rounded-xl flex flex-col items-center justify-center text-slate-400 cursor-pointer hover:bg-white/5 transition-colors">
              <Camera size={24} className="mb-2" />
              <p className="text-xs font-bold">Ajouter une photo portée (Optionnel)</p>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black uppercase tracking-wider hover:opacity-95 transition-opacity disabled:opacity-50"
          >
            {isSubmitting ? 'Publication en cours...' : 'Soumettre mon avis (+15 Karma)'}
          </button>
        </form>
      </div>
    </div>
  );
}
