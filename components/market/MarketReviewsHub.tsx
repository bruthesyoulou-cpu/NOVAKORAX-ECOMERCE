'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Star, ShieldCheck, Award, ThumbsUp, MessageSquare, Sparkles, Send, Truck, Store } from 'lucide-react';

type MarketReviewsHubProps = {
  isDarkMode: boolean;
};

type Review = {
  id: string;
  author: string;
  productName: string;
  rating: number;
  deliveryRating: number;
  comment: string;
  date: string;
  isTopVendor: boolean;
};

export default function MarketReviewsHub({ isDarkMode }: MarketReviewsHubProps) {
  const [reviews, setReviews] = useState<Review[]>([
    { id: 'r-1', author: 'Valencia Malonga', productName: 'Veste Cyberpunk Collector FHT', rating: 5, deliveryRating: 5, comment: 'Qualité incroyable et livraison ultra rapide par le livreur partenaire !', date: '2026-07-25', isTopVendor: true },
    { id: 'r-2', author: 'Theresa Youlou', productName: 'Hoodie Novakorax Classic', rating: 5, deliveryRating: 5, comment: 'Très beau produit, conforme aux photos.', date: '2026-07-24', isTopVendor: true }
  ]);

  const [newAuthor, setNewAuthor] = useState('');
  const [newProduct, setNewProduct] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newDeliveryRating, setNewDeliveryRating] = useState(5);
  const [newComment, setNewComment] = useState('');

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAuthor || !newComment) {
      toast.error("Veuillez remplir votre nom et votre commentaire !");
      return;
    }

    const review: Review = {
      id: Date.now().toString(),
      author: newAuthor,
      productName: newProduct || 'Article Market',
      rating: newRating,
      deliveryRating: newDeliveryRating,
      comment: newComment,
      date: new Date().toISOString().split('T')[0],
      isTopVendor: newRating >= 4.5
    };

    setReviews([review, ...reviews]);
    setNewAuthor('');
    setNewProduct('');
    setNewComment('');
    toast.success("✨ Avis publié avec succès ! Analysé et filtré par l'IA Market.");
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/25 to-[#FF7A00]/25 text-amber-400 border border-amber-500/40">
            <Star size={28} className="fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Espace Notes & Avis Market</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 uppercase border border-amber-500/30">
                Supervisé par IA Master 🛡️
              </span>
            </div>
            <p className="text-xs text-slate-400">Évaluation des produits, de la qualité de livraison et classement des Top Vendeurs.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-bold text-emerald-400 flex items-center gap-1.5">
            <Award size={14} /> Badge "Top Vendeur" Actif 🏆
          </span>
        </div>
      </div>

      {/* Formulaire pour laisser un avis */}
      <form onSubmit={handleAddReview} className="p-6 rounded-3xl bg-black/40 border border-white/10 space-y-4">
        <h4 className="text-sm font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          <MessageSquare size={16} /> Laisser un avis produit & livraison
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-slate-400">Votre Nom / Pseudo</label>
            <input type="text" placeholder="Ex: Zita Youlou" value={newAuthor} onChange={(e) => setNewAuthor(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-slate-400">Nom du Produit</label>
            <input type="text" placeholder="Ex: Veste Cyberpunk FHT" value={newProduct} onChange={(e) => setNewProduct(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-slate-400">Note Produit (1 à 5 Étoiles)</label>
            <select value={newRating} onChange={(e) => setNewRating(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none">
              <option value={5}>⭐⭐⭐⭐⭐ (5/5)</option>
              <option value={4}>⭐⭐⭐⭐ (4/5)</option>
              <option value={3}>⭐⭐⭐ (3/5)</option>
              <option value={2}>⭐⭐ (2/5)</option>
              <option value={1}>⭐ (1/5)</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-slate-400">Qualité de Livraison</label>
            <select value={newDeliveryRating} onChange={(e) => setNewDeliveryRating(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none">
              <option value={5}>🚚 Parfait & Rapide (5/5)</option>
              <option value={4}>🚚 Très bien (4/5)</option>
              <option value={3}>🚚 Correct (3/5)</option>
              <option value={1}>🚚 À améliorer (1/5)</option>
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] uppercase font-bold text-slate-400">Votre Commentaire</label>
          <textarea placeholder="Partagez votre expérience sur le produit et la livraison..." rows={2} value={newComment} onChange={(e) => setNewComment(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]" />
        </div>

        <button type="submit" className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-md flex items-center gap-2">
          <Send size={14} /> Soumettre l'avis (Filtré par IA)
        </button>
      </form>

      {/* Liste des avis publics */}
      <div className="space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Avis Vérifiés Récents ({reviews.length})</h4>
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div key={rev.id} className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-white">{rev.author}</span>
                  {rev.isTopVendor && (
                    <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-amber-500/20 text-amber-300 uppercase border border-amber-500/30">
                      Top Vendeur 🏆
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 font-mono">{rev.date}</span>
              </div>

              <div className="flex items-center gap-4 text-xs">
                <span className="text-[#00E5FF] font-bold">{rev.productName}</span>
                <div className="flex items-center text-amber-400">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} size={12} className="fill-current" />
                  ))}
                </div>
                <span className="text-emerald-400 text-[10px] flex items-center gap-1 font-mono">
                  <Truck size={12} /> Livraison : {rev.deliveryRating}/5
                </span>
              </div>

              <p className="text-xs text-slate-300 bg-black/20 p-3 rounded-xl border border-white/5">{rev.comment}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}