'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Store, Package, Plus, Trash2, Video, Tag, Heart, Calendar, Share2, ShieldCheck, Sparkles, Star, Upload, Users, Send, CheckCircle2 } from 'lucide-react';
import FileUploaderModal from '@/components/admin/FileUploaderModal';
import { securityService } from '@/components/admin/ai-master/aiMasterSecurityService';

type OfficialStoreAdminManagerProps = {
  isDarkMode: boolean;
};

type OfficialProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  sizes: string;
  colors: string;
  imageUrl?: string;
};

type Campaign = {
  id: string;
  message: string;
  date: string;
  reach: string;
};

export default function OfficialStoreAdminManager({ isDarkMode }: OfficialStoreAdminManagerProps) {
  const [storeName, setStoreName] = useState<string>('Novakorax Official Flagship');
  const [eventTheme, setEventTheme] = useState<string>('Standard 2026');
  const [activeTab, setActiveTab] = useState<'catalog' | 'media' | 'analytics' | 'admin_options' | 'followers'>('catalog');

  // États pour le gestionnaire de fichiers modal
  const [isUploaderOpen, setIsUploaderOpen] = useState(false);
  const [uploaderTarget, setUploaderTarget] = useState<'product' | 'media'>('product');

  // Catalogue de la boutique officielle
  const [products, setProducts] = useState<OfficialProduct[]>([
    { id: 'off-1', name: 'Veste Cyberpunk Collector FHT', category: 'Textile', price: 45000, stock: 25, description: 'Édition limitée officielle de la marque.', sizes: 'M, L, XL', colors: 'Noir / Cyan', imageUrl: '' }
  ]);

  // Formulaire d'ajout produit
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Textile');
  const [price, setPrice] = useState<number>(0);
  const [stock, setStock] = useState<number>(15);
  const [description, setDescription] = useState('');
  const [sizes, setSizes] = useState('S, M, L');
  const [colors, setColors] = useState('Noir');
  const [productImageUrl, setProductImageUrl] = useState('');

  // Formulaire Fil Multimédia / Live
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaCaption, setMediaCaption] = useState('');

  // États pour la section Abonnés & Campagnes intégrée
  const [promoMessage, setPromoMessage] = useState('');
  const [sentCampaigns, setSentCampaigns] = useState<Campaign[]>([
    { id: '1', message: 'Flash Drop -20% sur toute la collection streetwear pour nos abonnés VIP...', date: "Aujourd'hui, 11:30", reach: '1,245 abonnés' }
  ]);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || price <= 0) {
      toast.error("Veuillez renseigner un nom et un prix valide !");
      return;
    }
    const newP: OfficialProduct = {
      id: Date.now().toString(),
      name,
      category,
      price,
      stock,
      description: description || 'Description officielle de la boutique.',
      sizes,
      colors,
      imageUrl: productImageUrl
    };
    setProducts([newP, ...products]);
    
    securityService.logAction(`Ajout du produit officiel : ${name}`, 'Admin Principal', 'INFO');

    setName('');
    setPrice(0);
    setDescription('');
    setProductImageUrl('');
    toast.success("✨ Produit publié avec succès dans la Boutique Officielle et synchronisé avec le Market !");
  };

  const handleDelete = (id: string) => {
    securityService.logAction(`Suppression de l'article ID: ${id} du catalogue officiel`, 'Admin Principal', 'WARNING');
    setProducts(products.filter(p => p.id !== id));
    toast.info("Article retiré de la boutique officielle et consigné dans les logs de sécurité.");
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoMessage.trim()) {
      toast.error("Veuillez saisir un message de promotion !");
      return;
    }
    
    const newCampaign: Campaign = {
      id: Date.now().toString(),
      message: promoMessage,
      date: "À l'instant",
      reach: '1,245 abonnés'
    };

    setSentCampaigns([newCampaign, ...sentCampaigns]);
    securityService.logAction(`Diffusion d'une campagne ciblée aux abonnés : "${promoMessage}"`, 'Admin Principal', 'INFO');
    toast.success("🚀 Campagne ciblée envoyée avec succès à tous vos abonnés par l'IA Master !");
    setPromoMessage('');
  };

  return (
    <div className={`p-4 sm:p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 sm:space-y-8 transition-colors duration-500 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-slate-200 text-slate-950'
    }`}>
      
      {/* En-tête (Responsive) */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-[#FF7A00]/25 text-[#00E5FF] border border-[#00E5FF]/40">
            <Store size={28} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base sm:text-xl font-black uppercase tracking-wider">{storeName} – Panel Officiel Admin</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/20 text-cyan-300 uppercase border border-[#00E5FF]/30">
                Supervision Suprême 👑
              </span>
            </div>
            <p className="text-xs text-slate-400">Gestion exclusive de la boutique officielle et synchronisation instantanée Market.</p>
          </div>
        </div>

        <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-xs font-mono font-bold uppercase tracking-wider text-[#FF7A00]">
          Événement : <span className={isDarkMode ? 'text-white' : 'text-slate-900'}>{eventTheme}</span>
        </div>
      </div>

      {/* Navigation interne */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 p-1.5 rounded-2xl bg-black/30 border border-white/10">
        <button onClick={() => setActiveTab('catalog')} className={`py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${activeTab === 'catalog' ? 'bg-[#00E5FF] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>🛍️ Catalogue</button>
        <button onClick={() => setActiveTab('media')} className={`py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${activeTab === 'media' ? 'bg-[#FF7A00] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>🎥 Multimédia</button>
        <button onClick={() => setActiveTab('followers')} className={`py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${activeTab === 'followers' ? 'bg-orange-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>👥 Abonnés</button>
        <button onClick={() => setActiveTab('analytics')} className={`py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${activeTab === 'analytics' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>📊 CA & Ventes</button>
        <button onClick={() => setActiveTab('admin_options')} className={`py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${activeTab === 'admin_options' ? 'bg-purple-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>⚡ Options Admin</button>
      </div>

      {/* Contenu des onglets */}
      <div className="pt-2">
        {activeTab === 'catalog' ? (
          <div className="space-y-6">
            <form onSubmit={handleAddProduct} className="p-4 sm:p-6 rounded-3xl bg-black/40 border border-white/10 space-y-4">
              <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
                <Plus size={16} /> Ajouter un Article Officiel (Synchro Market Directe)
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Nom du produit</label>
                  <input type="text" placeholder="Ex: Hoodie Exclusif..." value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Catégorie</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none">
                    <option value="Textile">Textile</option>
                    <option value="Chaussures">Chaussures</option>
                    <option value="Accessoires">Accessoires</option>
                    <option value="Électronique">Électronique</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Prix (FCFA)</label>
                  <input type="number" placeholder="35000" value={price || ''} onChange={(e) => setPrice(Number(e.target.value))} className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Visuel Produit (Gestionnaire de Fichiers)</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input type="text" placeholder="URL de l'image ou utiliser le gestionnaire..." value={productImageUrl} onChange={(e) => setProductImageUrl(e.target.value)} className="flex-1 px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none" />
                  <button type="button" onClick={() => { setUploaderTarget('product'); setIsUploaderOpen(true); }} className="px-4 py-2.5 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-[#00E5FF] text-xs font-bold uppercase tracking-wider hover:bg-cyan-500/30 cursor-pointer flex items-center justify-center gap-1.5">
                    <Upload size={14} /> Parcourir
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Tailles / Pointures</label>
                  <input type="text" placeholder="S, M, L..." value={sizes} onChange={(e) => setSizes(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Couleurs</label>
                  <input type="text" placeholder="Noir, Blanc..." value={colors} onChange={(e) => setColors(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Stock initial</label>
                  <input type="number" placeholder="20" value={stock} onChange={(e) => setStock(Number(e.target.value))} className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Description détaillée</label>
                <input type="text" placeholder="Description visible dans le Market officiel..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none" />
              </div>

              <button type="submit" className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-md">
                Publier dans la Boutique & Synchroniser le Market
              </button>
            </form>

            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Catalogue Actif ({products.length})</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {products.map((p) => (
                  <div key={p.id} className="p-4 rounded-2xl bg-black/30 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    {p.imageUrl && <img src={p.imageUrl} alt={p.name} className="w-full sm:w-16 h-28 sm:h-16 object-cover rounded-xl border border-white/10" />}
                    <div className="space-y-1 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h5 className="text-xs font-black text-white">{p.name}</h5>
                        <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-cyan-500/20 text-cyan-300 uppercase">{p.category}</span>
                      </div>
                      <p className="text-[11px] text-slate-300">{p.description}</p>
                      <div className="flex items-center gap-4 text-xs font-mono font-bold pt-1">
                        <span className="text-[#00E5FF]">{p.price.toLocaleString()} FCFA</span>
                        <span className="text-emerald-400">Stock : {p.stock}</span>
                      </div>
                    </div>
                    <button type="button" onClick={() => handleDelete(p.id)} className="w-full sm:w-auto p-2.5 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer flex justify-center items-center">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : activeTab === 'media' ? (
          <div className="space-y-4">
            <h4 className="text-sm font-black uppercase tracking-wider text-[#FF7A00]">Fil d'Actualité Multimédia & Lives Officiels</h4>
            <div className="p-4 sm:p-6 rounded-2xl bg-black/40 border border-white/10 space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold text-slate-400">Média (Vidéo / Reel / Image)</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input type="text" placeholder="URL du média..." value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} className="flex-1 px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none" />
                  <button type="button" onClick={() => { setUploaderTarget('media'); setIsUploaderOpen(true); }} className="px-4 py-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold uppercase tracking-wider hover:bg-amber-500/30 cursor-pointer flex items-center justify-center gap-1.5">
                    <Upload size={14} /> Gestionnaire
                  </button>
                </div>
              </div>
              <button type="button" onClick={() => { if (!mediaUrl) { toast.error("Veuillez sélectionner ou uploader un média !"); return; } toast.success("🎥 Diffusion Live & Post synchronisés !"); setMediaUrl(''); }} className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-[#FF7A00] to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer">
                Publier sur le Fil Social & Réseaux
              </button>
            </div>
          </div>
        ) : activeTab === 'followers' ? (
          <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 ${
            isDarkMode ? 'bg-[#0E244E]/90 border-orange-500/30 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-orange-500/10 text-orange-400 border border-orange-500/30">
                  <Users size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-black uppercase tracking-wider">Gestion de mes Abonnés & Campagnes</h3>
                  <p className="text-xs text-slate-400">Analysez l'engagement de votre communauté et diffusez des offres exclusives.</p>
                </div>
              </div>
              <span className="text-xs font-mono px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 flex items-center gap-1">
                <Sparkles size={12} /> Sécurité IA Master
              </span>
            </div>

            {/* Cartes KPIs entièrement uniformisées avec des blocs div indépendants */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-black/20 border border-white/10 flex flex-col justify-between space-y-2">
                <span className="text-[10px] uppercase text-slate-400 font-extrabold tracking-wider">Total Abonnés</span>
                <div className="text-2xl font-black text-orange-400">1,245</div>
                <span className="text-[9px] text-emerald-400 font-medium">📈 +12% cette semaine</span>
              </div>
              <div className="p-4 rounded-2xl bg-black/20 border border-white/10 flex flex-col justify-between space-y-2">
                <span className="text-[10px] uppercase text-slate-400 font-extrabold tracking-wider">Taux d'Engagement</span>
                <div className="text-2xl font-black text-cyan-400">84.2%</div>
                <span className="text-[9px] text-slate-400 font-medium">Très fort taux d'ouverture</span>
              </div>
              <div className="p-4 rounded-2xl bg-black/20 border border-white/10 flex flex-col justify-between space-y-2">
                <span className="text-[10px] uppercase text-slate-400 font-extrabold tracking-wider">VIP Followers</span>
                <div className="text-2xl font-black text-amber-400">310</div>
                <span className="text-[9px] text-amber-400 font-medium">👑 Avantages exclusifs actifs</span>
              </div>
            </div>

            <form onSubmit={handleSendBroadcast} className="space-y-4 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Envoyer une Campagne Ciblée aux Abonnés</h4>
              <textarea
                rows={3}
                value={promoMessage}
                onChange={(e) => setPromoMessage(e.target.value)}
                placeholder="Ex: Flash Drop -20% sur toute la collection streetwear pour nos abonnés VIP..."
                className="w-full p-4 rounded-2xl border border-white/10 bg-black/30 text-xs text-white focus:border-orange-500 outline-none resize-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(255,122,0,0.4)] hover:scale-105 transition-all cursor-pointer flex items-center gap-2"
                >
                  <Send size={14} /> Diffuser la Notification IA
                </button>
              </div>
            </form>

            {/* HISTORIQUE DIRECT DES CAMPAGNES DIFFUSÉES */}
            <div className="space-y-3 pt-4 border-t border-white/10">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Historique des Campagnes Diffusées ({sentCampaigns.length})</h4>
              <div className="space-y-2">
                {sentCampaigns.map((camp) => (
                  <div key={camp.id} className="p-4 rounded-2xl bg-black/30 border border-white/10 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 size={14} className="text-emerald-400" />
                        <span className="text-[10px] font-mono text-emerald-400 font-bold">Transmis à {camp.reach}</span>
                        <span className="text-[10px] text-slate-400 font-mono">• {camp.date}</span>
                      </div>
                      <p className="text-xs text-white font-medium">"{camp.message}"</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : activeTab === 'analytics' ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <p className="text-xs font-bold uppercase text-slate-400">CA Boutique Officielle</p>
                <h4 className="text-2xl font-black font-mono text-[#00E5FF]">5 850 000 FCFA</h4>
              </div>
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <p className="text-xs font-bold uppercase text-slate-400">Commandes & Livraisons</p>
                <h4 className="text-2xl font-black font-mono text-[#FF7A00]">42 En cours</h4>
              </div>
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <p className="text-xs font-bold uppercase text-slate-400">Notes & Avis Market</p>
                <div className="flex items-center gap-1 pt-1">
                  <Star size={16} className="text-amber-400 fill-current" />
                  <span className="text-lg font-black font-mono text-white">4.9 / 5.0</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <h4 className="text-sm font-black uppercase tracking-wider text-purple-400">Fonctionnalités Innovantes Réservées Admin</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-3">
                <h5 className="text-xs font-bold uppercase text-[#00E5FF]">Campagnes Promo Admin</h5>
                <button type="button" onClick={() => { securityService.logAction("Génération d'un code promo VIP", 'Admin Principal', 'INFO'); toast.success("⚡ Code promo VIP Admin généré !"); }} className="px-4 py-2.5 rounded-xl bg-[#00E5FF] text-slate-950 font-black text-xs uppercase cursor-pointer">Générer Code Promo</button>
              </div>
              <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-3">
                <h5 className="text-xs font-bold uppercase text-[#FF7A00]">Mode Événementiel</h5>
                <div className="flex flex-wrap gap-2">
                  {['Black Friday', 'Noël', 'Standard'].map((theme) => (
                    <button key={theme} type="button" onClick={() => { setEventTheme(theme); toast.success(`🎉 Thème "${theme}" appliqué !`); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${eventTheme === theme ? 'bg-[#FF7A00] text-slate-950' : 'bg-white/10 text-white'}`}>{theme}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <FileUploaderModal
        isOpen={isUploaderOpen}
        onClose={() => setIsUploaderOpen(false)}
        isDarkMode={isDarkMode}
        onSelectFile={(url) => {
          if (uploaderTarget === 'product') {
            setProductImageUrl(url);
            toast.success("📁 Visuel produit injecté !");
          } else {
            setMediaUrl(url);
            toast.success("🎥 Média injecté !");
          }
        }}
      />

    </div>
  );
}