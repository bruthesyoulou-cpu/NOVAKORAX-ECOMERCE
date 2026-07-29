'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Heart, FileText, Upload, Calendar, Sparkles, ShieldCheck, BarChart3, Bell, Tag, Award, Video, Trash2 } from 'lucide-react';

type FoundationAdminManagerProps = {
  isDarkMode: boolean;
};

type FoundationPost = {
  id: string;
  title: string;
  category: 'evenement' | 'rapport' | 'campagne' | 'projet';
  date: string;
  status: 'Publié' | 'Programmé par IA';
  impact: string;
};

export default function FoundationAdminManager({ isDarkMode }: FoundationAdminManagerProps) {
  const [activeTab, setActiveTab] = useState<'form' | 'feed' | 'library' | 'analytics' | 'innovations'>('form');

  // État du formulaire de publication
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'evenement' | 'rapport' | 'campagne' | 'projet'>('campagne');
  const [description, setDescription] = useState('');
  const [scheduleType, setScheduleType] = useState<'now' | 'ai'>('now');

  // Liste des publications de la Fondation
  const [posts, setPosts] = useState<FoundationPost[]>([
    { id: 'f-1', title: 'Campagne de distribution de kits scolaires', category: 'campagne', date: '2026-06-15', status: 'Publié', impact: '1,200 enfants aidés' },
    { id: 'f-2', title: 'Rapport d’impact trimestriel FHT', category: 'rapport', date: '2026-07-01', status: 'Programmé par IA', impact: 'Généré automatiquement' }
  ]);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) {
      toast.error("Veuillez renseigner un titre pour la publication !");
      return;
    }

    const newPost: FoundationPost = {
      id: Date.now().toString(),
      title,
      category,
      date: new Date().toISOString().split('T')[0],
      status: scheduleType === 'ai' ? 'Programmé par IA' : 'Publié',
      impact: 'En cours de calcul...'
    };

    setPosts([newPost, ...posts]);
    setTitle('');
    setDescription('');
    toast.success(scheduleType === 'ai' ? "🤖 IA Master : Publication programmée automatiquement selon l'événement !" : "🚀 Publié avec succès dans le Fil Social et synchronisé avec le Market !");
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-purple-500/30 text-white' : 'bg-white border-purple-500/30 text-slate-950'
    }`}>
      
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-purple-500/25 to-pink-500/25 text-purple-400 border border-purple-500/40">
            <Heart size={28} className="fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Panel Fondation – Heaven Terrence Foundation (FHT)</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300 uppercase border border-purple-500/30">
                IA Master & Solidaire 🤝
              </span>
            </div>
            <p className="text-xs text-slate-400">Gestion centralisée des campagnes humanitaires, rapports d'impact et synchronisation Market.</p>
          </div>
        </div>

        <div className="px-4 py-2 rounded-xl bg-purple-500/10 border border-purple-500/30 text-xs font-mono font-bold uppercase tracking-wider text-purple-300">
          Statut : <span className="text-emerald-400">Actif & Sécurisé</span>
        </div>
      </div>

      {/* Navigation interne */}
      <div className="flex flex-wrap p-1 rounded-2xl bg-black/30 border border-white/10">
        <button onClick={() => setActiveTab('form')} className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${activeTab === 'form' ? 'bg-purple-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>📝 Formulaire Publication</button>
        <button onClick={() => setActiveTab('feed')} className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${activeTab === 'feed' ? 'bg-[#00E5FF] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>📰 Fil & Historique</button>
        <button onClick={() => setActiveTab('library')} className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${activeTab === 'library' ? 'bg-[#FF7A00] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>📁 Bibliothèque FHT</button>
        <button onClick={() => setActiveTab('analytics')} className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${activeTab === 'analytics' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>📊 Stats IA & Dons</button>
        <button onClick={() => setActiveTab('innovations')} className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${activeTab === 'innovations' ? 'bg-pink-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>✨ Innovations FHT</button>
      </div>

      {/* Contenu des onglets */}
      <div className="pt-2">
        {activeTab === 'form' ? (
          <form onSubmit={handlePublish} className="p-6 rounded-3xl bg-black/40 border border-white/10 space-y-4">
            <h4 className="text-sm font-black uppercase tracking-wider text-purple-400 flex items-center gap-2">
              <Sparkles size={16} /> Publier un Contenu Fondation (Synchro Fil Social & Market)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Titre de la publication</label>
                <input type="text" placeholder="Ex: Campagne d'hiver 2026..." value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-purple-500" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Catégorie</label>
                <select value={category} onChange={(e) => setCategory(e.target.value as any)} className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none">
                  <option value="evenement">Événement</option>
                  <option value="rapport">Rapport d'impact</option>
                  <option value="campagne">Campagne solidaire</option>
                  <option value="projet">Projet humanitaire</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">Description détaillée</label>
              <textarea placeholder="Rédigez l'annonce de la fondation..." rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-purple-500" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400">Upload de Fichiers (Vidéos, Images, PDF)</span>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => toast.success("📁 Fichiers multimédias importés dans la Bibliothèque FHT !")} className="px-4 py-2 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-bold flex items-center gap-2 cursor-pointer">
                    <Upload size={14} /> Parcourir les fichiers
                  </button>
                  <span className="text-[10px] text-slate-400">PDF, MP4, PNG, JPG acceptés</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400">Planification & IA Market</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setScheduleType('now')} className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${scheduleType === 'now' ? 'bg-purple-500 text-slate-950' : 'bg-black/40 text-slate-300'}`}>Publication en direct</button>
                  <button type="button" onClick={() => setScheduleType('ai')} className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${scheduleType === 'ai' ? 'bg-[#00E5FF] text-slate-950' : 'bg-black/40 text-slate-300'}`}>Planification IA (Auto)</button>
                </div>
              </div>
            </div>

            <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 via-pink-500 to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-lg">
              Publier et synchroniser avec le Fil Social & Market
            </button>
          </form>
        ) : activeTab === 'feed' ? (
          <div className="space-y-4">
            <h4 className="text-sm font-black uppercase tracking-wider text-[#00E5FF]">Fil d'Actualité & Historique des Publications FHT</h4>
            <div className="space-y-3">
              {posts.map((p) => (
                <div key={p.id} className="p-4 rounded-2xl bg-black/30 border border-white/10 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h5 className="text-xs font-black text-white">{p.title}</h5>
                      <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-purple-500/20 text-purple-300 uppercase">{p.category}</span>
                      <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-emerald-500/20 text-emerald-400 uppercase">{p.status}</span>
                    </div>
                    <p className="text-[11px] text-slate-300">Impact estimé : <strong className="text-[#00E5FF]">{p.impact}</strong> | Date : {p.date}</p>
                  </div>
                  <button onClick={() => { setPosts(posts.filter(x => x.id !== p.id)); toast.info("Publication retirée."); }} className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : activeTab === 'library' ? (
          <div className="space-y-4">
            <h4 className="text-sm font-black uppercase tracking-wider text-[#FF7A00]">Bibliothèque Fondation & Médias Sécurisés</h4>
            <p className="text-xs text-slate-300">Espace de stockage centralisé pour toutes les vidéos de témoignages, images de terrain et rapports officiels PDF.</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                <FileText size={24} className="text-[#FF7A00]" />
                <h5 className="text-xs font-bold text-white">Rapports d'impact 2026.pdf</h5>
                <p className="text-[10px] text-slate-400">PDF • 4.2 Mo • Synchronisé</p>
              </div>
              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                <Video size={24} className="text-[#00E5FF]" />
                <h5 className="text-xs font-bold text-white">Témoignage_Terrain_FHT.mp4</h5>
                <p className="text-[10px] text-slate-400">Vidéo • 28 Mo • HD</p>
              </div>
            </div>
          </div>
        ) : activeTab === 'analytics' ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <p className="text-xs font-bold uppercase text-slate-400">Dons Totaux Générés</p>
                <h4 className="text-2xl font-black font-mono text-purple-300">3 450 000 FCFA</h4>
                <p className="text-[10px] text-emerald-400">Relié aux achats et micro-dons Market</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <p className="text-xs font-bold uppercase text-slate-400">Engagement Fil Social</p>
                <h4 className="text-2xl font-black font-mono text-[#00E5FF]">14.2k Vues</h4>
                <p className="text-[10px] text-slate-300">Likes, partages et commentaires actifs</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <p className="text-xs font-bold uppercase text-slate-400">Notifications d'Impact</p>
                <h4 className="text-2xl font-black font-mono text-[#FF7A00]">840 Envoyées</h4>
                <p className="text-[10px] text-slate-400">Donateurs informés en direct</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <h4 className="text-sm font-black uppercase tracking-wider text-pink-400">Fonctionnalités Innovantes & Mode Événementiel</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-3">
                <h5 className="text-xs font-bold uppercase text-pink-300 flex items-center gap-2"><Award size={16} /> Badge Solidaire Dynamique</h5>
                <p className="text-xs text-slate-300">Attribution automatique d'un badge FHT sur les profils des utilisateurs ayant contribué aux campagnes.</p>
                <button onClick={() => toast.success("🎖️ Badge solidaire activé sur tous les profils donateurs !")} className="px-4 py-2 rounded-xl bg-pink-500 text-slate-950 font-black text-xs uppercase cursor-pointer">Activer les Badges Solidaires</button>
              </div>

              <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-3">
                <h5 className="text-xs font-bold uppercase text-[#00E5FF] flex items-center gap-2"><Tag size={16} /> Code Promo Solidaire Market</h5>
                <p className="text-xs text-slate-300">Liez une campagne de la fondation à un code promo sur le Market (ex: 5% reversés).</p>
                <button onClick={() => toast.success("🎟️ Code promo solidaire FHT généré pour le Market !")} className="px-4 py-2 rounded-xl bg-[#00E5FF] text-slate-950 font-black text-xs uppercase cursor-pointer">Générer Code Solidaire</button>
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}