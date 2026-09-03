'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Heart, MessageSquare, Share2, Sparkles, ShieldCheck, Play, Send, ThumbsUp, Flame } from 'lucide-react';

type Post = {
  id: string;
  adminName: string;
  role: string;
  avatar: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption: string;
  aiExplanation: string;
  likes: number;
  commentsCount: number;
  date: string;
};

type CharityFeedProps = {
  isDarkMode: boolean;
  data?: any;
};

export default function CharityFeed({ isDarkMode, data }: CharityFeedProps) {
  const [posts, setPosts] = useState<Post[]>([
    {
      id: 'post-1',
      adminName: 'Malonga (Direction FHT)',
      role: 'Fondateur & Ingénieur Principal',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      mediaUrl: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80',
      mediaType: 'image',
      caption: 'Distribution de kits alimentaires et vestimentaires de la campagne d’été dans les quartiers partenaires de Dakar ! Merci à tous nos donateurs solidaires. 🤝✨',
      aiExplanation: 'Pourquoi ce don ? Chaque kit distribué garantit 3 jours de sécurité nutritionnelle et renforce le tissu social local.',
      likes: 342,
      commentsCount: 28,
      date: 'Il y a 2 heures'
    },
    {
      id: 'post-2',
      adminName: 'Dominique Kathleen',
      role: 'Coordinatrice Humanitaire FHT',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
      mediaUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80',
      mediaType: 'image',
      caption: 'Atelier de sensibilisation et éducation pour les jeunes talents de la communauté. L’avenir se construit ensemble ! 📚💡',
      aiExplanation: 'Pourquoi ce projet ? L’accès à l’éducation de base réduit de 40% la précarité à long terme selon les analyses de l’IA Master.',
      likes: 512,
      commentsCount: 45,
      date: 'Il y a 1 jour'
    }
  ]);

  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [postComments, setPostComments] = useState<Record<string, string[]>>({
    'post-1': ['Magnifique initiative ! Fier d’être membre FHT 💙', 'Force à toute l’équipe !'],
    'post-2': ['Bravo pour ce suivi constant sur le terrain.']
  });

  const handleLike = (id: string) => {
    const isLiked = likedPosts[id];
    setLikedPosts(prev => ({ ...prev, [id]: !isLiked }));
    setPosts(prev => prev.map(p => {
      if (p.id === id) {
        return { ...p, likes: isLiked ? p.likes - 1 : p.likes + 1 };
      }
      return p;
    }));
    if (!isLiked) {
      toast.success("❤️ Post liké ! Merci pour votre soutien.");
    }
  };

  const handleShare = (caption: string) => {
    navigator.clipboard.writeText(`https://heaven-terrence-foundation.org/posts/${Math.random().toString(36).substring(7)}`);
    toast.success("🔗 Lien de la publication caritative copié dans le presse-papier !");
  };

  const handleAddComment = (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    const comment = commentInputs[postId];
    if (!comment || !comment.trim()) return;

    // Simulation de modération IA Master
    toast.success("🤖 IA Master : Commentaire modéré et publié avec succès !");

    setPostComments(prev => ({
      ...prev,
      [postId]: [...(prev[postId] || []), comment.trim()]
    }));
    setCommentInputs(prev => ({ ...prev, [postId]: '' }));
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p));
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8 animate-fadeIn pb-16 text-white">
      
      {/* En-tête du Fil Caritatif */}
      <div className={`p-6 rounded-3xl border backdrop-blur-2xl shadow-xl flex items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#FF7A00]/30' : 'bg-white border-[#FF7A00]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-[#00E5FF]/20 text-[#FF7A00] border border-[#FF7A00]/30">
            <Flame size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black uppercase tracking-wider">Fil d'Actualité Caritatif</h3>
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-amber-500/20 text-amber-400 uppercase">
                Live FHT
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Suivez en temps réel l'impact de vos dons et les actions de la Fondation HT.
            </p>
          </div>
        </div>
      </div>

      {/* NOBLE HIGHLIGHT CARD: MYSTERY BOX SOLIDAIRE */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-[#FF7A00]/20 via-purple-500/10 to-[#00E5FF]/20 border-2 border-purple-500/40 shadow-[0_0_25px_rgba(168,85,247,0.25)] space-y-4 relative overflow-hidden animate-pulse">
        <div className="absolute top-0 right-0 bg-purple-500 text-slate-950 text-[10px] font-black px-4 py-1 rounded-bl-2xl uppercase tracking-wider">
          Événement Spécial FHT 🎁
        </div>
        
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-purple-500/20 text-purple-300 border border-purple-500/30">
            <span className="text-2xl">🎁</span>
          </div>
          <div>
            <h4 className="text-base font-black uppercase text-white tracking-wide">Mystery Box Solidaire FHT</h4>
            <p className="text-[11px] text-purple-300 font-mono">100% des bénéfices reversés • Drop limité & Anti-Bots</p>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Tentez de débloquer une pièce d’archive collector ultra-rare Novakorax scellée avec sa puce NFC d'authenticité. Votre contribution aide directement à financer nos campagnes humanitaires en cours.
        </p>

        <div className="flex items-center justify-between pt-2 border-t border-white/10">
          <span className="text-xs font-mono font-bold text-white">Prix : 15 000 FCFA</span>
          <button
            onClick={() => {
              toast.success("🎁 Inscription à la Mystery Box Solidaire FHT enregistrée ! Tirage au sort anti-bots très prochainement.");
            }}
            className="px-4 py-2 rounded-xl bg-purple-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:scale-[1.02] transition-all cursor-pointer"
          >
            🎲 Participer au Drop
          </button>
        </div>
      </div>

      {/* Liste des Publications format Reels / Social */}
      <div className="space-y-6">
        {posts.map((post) => {
          const isLiked = likedPosts[post.id];
          const comments = postComments[post.id] || [];

          return (
            <div key={post.id} className="rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl overflow-hidden shadow-2xl space-y-4 pb-6">
              
              {/* Infos Admin / Auteur */}
              <div className="p-5 flex items-center justify-between border-b border-white/10">
                <div className="flex items-center gap-3">
                  <img src={post.avatar} alt={post.adminName} className="w-11 h-11 rounded-full object-cover border border-[#00E5FF]/40" />
                  <div>
                    <h5 className="text-xs font-black text-white">{post.adminName}</h5>
                    <p className="text-[10px] font-mono text-[#00E5FF]">{post.role}</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-slate-400">{post.date}</span>
              </div>

              {/* Média (Image ou Vidéo style TikTok) */}
              <div className="relative h-96 w-full bg-black overflow-hidden group">
                <img src={post.mediaUrl} alt="Action humanitaire FHT" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                
                {post.mediaType === 'video' && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center border border-white/20 text-white cursor-pointer hover:scale-110 transition-transform">
                      <Play size={24} className="fill-white" />
                    </div>
                  </div>
                )}

                <div className="absolute bottom-4 left-4 right-4">
                  <p className="text-xs text-white leading-relaxed font-medium drop-shadow-md">{post.caption}</p>
                </div>
              </div>

              {/* Encadré IA Master : Explication du Pourquoi */}
              <div className="mx-5 p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-start gap-3">
                <Sparkles size={18} className="shrink-0 text-[#00E5FF] mt-0.5" />
                <div className="space-y-1">
                  <span className="text-[10px] font-mono font-bold text-[#00E5FF] uppercase">Transparence IA Master</span>
                  <p className="text-[11px] text-cyan-200 leading-snug">{post.aiExplanation}</p>
                </div>
              </div>

              {/* Boutons d'Interaction (Likes, Commentaires, Partages) */}
              <div className="px-5 flex items-center justify-between pt-2">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleLike(post.id)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isLiked ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' : 'bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <Heart size={16} className={isLiked ? 'fill-rose-400' : ''} /> {post.likes}
                  </button>

                  <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 text-slate-300 text-xs font-bold">
                    <MessageSquare size={16} className="text-[#00E5FF]" /> {post.commentsCount}
                  </div>
                </div>

                <button
                  onClick={() => handleShare(post.caption)}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                >
                  <Share2 size={16} /> Partager
                </button>
              </div>

              {/* Section Commentaires modérés */}
              <div className="px-5 pt-3 space-y-3 border-t border-white/10 mt-2">
                <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                  {comments.map((comm, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-white/5 text-[11px] text-slate-300">
                      {comm}
                    </div>
                  ))}
                </div>

                <form onSubmit={(e) => handleAddComment(post.id, e)} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Ajouter un commentaire solidaire..."
                    value={commentInputs[post.id] || ''}
                    onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs cursor-pointer shadow-md hover:opacity-90 shrink-0"
                  >
                    <Send size={14} />
                  </button>
                </form>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}