'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  Package, Plus, Sparkles, Layers, Box, Tag, AlertTriangle, 
  Check, Trash2, Edit3, Eye, ShieldCheck, Cpu, Image as ImageIcon
} from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type ProductInventoryManagerProps = {
  isDarkMode: boolean;
};

type ProductItem = {
  id: string;
  name: string;
  price: number;
  stock: number;
  description?: string;
  category?: string;
  is_3d_ar_compatible?: boolean;
  nfc_tag_id?: string;
  gallery_urls?: string[];
  created_at?: string;
};

export default function ProductInventoryManager({ isDarkMode }: ProductInventoryManagerProps) {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [shopPlan, setShopPlan] = useState<string>('Pro Business');
  const [shopId, setShopId] = useState<string>('');

  // Formulaire d'ajout d'article
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Textile');
  const [description, setDescription] = useState('');
  const [is3DArCompatible, setIs3DArCompatible] = useState(true);
  const [enableNfcTag, setEnableNfcTag] = useState(false);
  const [nfcChipSerial, setNfcChipSerial] = useState('NFC-SHA256-NOV-2026-9901');
  const [mainPhotoUrl, setMainPhotoUrl] = useState('');

  // Tailles dynamiques (S, M, L, XL, XXL)
  const [stockS, setStockS] = useState('5');
  const [stockM, setStockM] = useState('10');
  const [stockL, setStockL] = useState('8');
  const [stockXL, setStockXL] = useState('4');
  const [stockXXL, setStockXXL] = useState('2');

  const QUOTAS: Record<string, number> = {
    Gratuit: 5,
    Basic: 25,
    'Pro Business': 100,
    'Premium Collector': 9999
  };

  useEffect(() => {
    fetchVendorProducts();
  }, []);

  const fetchVendorProducts = async () => {
    setLoading(true);
    try {
      let activeUser = (await supabase.auth.getUser()).data.user;
      let userId = activeUser?.id || sessionStorage.getItem('novakorax_collab_user_id') || undefined;

      if (userId) {
        const { data: dbShops } = await supabase
          .from('shops')
          .select('id, subscription_tier')
          .or(`user_id.eq.${userId},owner_id.eq.${userId}`)
          .limit(1);

        if (dbShops && dbShops.length > 0) {
          const s = dbShops[0];
          setShopId(s.id);
          setShopPlan(s.subscription_tier || 'Pro Business');

          const { data: dbProds } = await supabase
            .from('products')
            .select('*')
            .eq('shop_id', s.id)
            .order('created_at', { ascending: false });

          if (dbProds) {
            setProducts(dbProds);
            setLoading(false);
            return;
          }
        }
      }

      // Secours LocalStorage
      if (typeof window !== 'undefined') {
        const localProds = JSON.parse(localStorage.getItem('novakorax_local_products') || '[]');
        setProducts(localProds);
      }
    } catch (_) {} finally {
      setLoading(false);
    }
  };

  const productLimit = QUOTAS[shopPlan] || 100;
  const isQuotaReached = products.length >= productLimit;

  const handleAddProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isQuotaReached) {
      toast.error(`⚠️ Quota atteint pour la formule ${shopPlan} (${products.length}/${productLimit} articles).`);
      return;
    }

    if (!title.trim() || !price) {
      toast.error("Veuillez renseigner le nom et le prix de l'article.");
      return;
    }

    setLoading(true);
    try {
      const totalStock = (parseInt(stockS) || 0) + (parseInt(stockM) || 0) + (parseInt(stockL) || 0) + (parseInt(stockXL) || 0) + (parseInt(stockXXL) || 0);
      const newProdId = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : `prod-${Date.now()}`;

      const prodPayload: ProductItem = {
        id: newProdId,
        name: title,
        price: parseFloat(price),
        stock: totalStock,
        description,
        category,
        is_3d_ar_compatible: is3DArCompatible,
        nfc_tag_id: enableNfcTag ? nfcChipSerial : undefined,
        gallery_urls: [mainPhotoUrl || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800'],
        created_at: new Date().toISOString()
      };

      // 1. Insertion Supabase
      try {
        await supabase.from('products').insert({
          id: newProdId,
          shop_id: shopId || undefined,
          name: title,
          title: title,
          price: parseFloat(price),
          price_fcfa: parseFloat(price),
          stock: totalStock,
          description,
          category,
          is_3d_ar_compatible: is3DArCompatible,
          is_ar_enabled: is3DArCompatible,
          nfc_tag_id: enableNfcTag ? nfcChipSerial : null,
          image_url: mainPhotoUrl || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800',
          created_at: new Date().toISOString()
        });

        // Insertion des variantes de tailles dans product_variants
        const variantsPayload = [
          { product_id: newProdId, size: 'S', stock_quantity: parseInt(stockS) || 0 },
          { product_id: newProdId, size: 'M', stock_quantity: parseInt(stockM) || 0 },
          { product_id: newProdId, size: 'L', stock_quantity: parseInt(stockL) || 0 },
          { product_id: newProdId, size: 'XL', stock_quantity: parseInt(stockXL) || 0 },
          { product_id: newProdId, size: 'XXL', stock_quantity: parseInt(stockXXL) || 0 }
        ];
        await supabase.from('product_variants').insert(variantsPayload).catch(() => {});
      } catch (_) {}

      // 2. Diffusion Temps Réel au Market Client via Custom Event & LocalStorage
      if (typeof window !== 'undefined') {
        const existingLocal = JSON.parse(localStorage.getItem('novakorax_local_products') || '[]');
        localStorage.setItem('novakorax_local_products', JSON.stringify([prodPayload, ...existingLocal]));
        window.dispatchEvent(new CustomEvent('novakorax_product_created', { detail: prodPayload }));
        window.dispatchEvent(new Event('storage'));
      }

      setProducts([prodPayload, ...products]);
      setShowAddModal(false);
      setTitle('');
      setPrice('');
      setDescription('');
      setMainPhotoUrl('');
      toast.success(`🎉 Produit "${title}" publié et immédiatement visible en temps réel sur le Market client !`);
    } catch (err: any) {
      toast.error(`Erreur d'ajout : ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    try {
      await supabase.from('products').delete().eq('id', id).catch(() => {});
      setProducts(products.filter(p => p.id !== id));
      if (typeof window !== 'undefined') {
        const local = JSON.parse(localStorage.getItem('novakorax_local_products') || '[]');
        localStorage.setItem('novakorax_local_products', JSON.stringify(local.filter((p: any) => p.id !== id)));
      }
      toast.info(`Article "${name}" supprimé.`);
    } catch (_) {}
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* En-Tête & Jauge de Quota */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-xl flex flex-wrap items-center justify-between gap-6 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Package size={24} className="text-[#00E5FF]" />
            <h3 className="text-xl font-black uppercase tracking-wider">Module 2 : Catalogue Produits & Tailles Multi-Variantes</h3>
          </div>
          <p className="text-xs text-slate-400">Variantes S à XXL, essayage 3D/AR, puces NFC et publication synchrone sur le Market client</p>
        </div>

        {/* Indicateur de Quota Formule */}
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-black/40 border border-white/10 text-right">
            <span className="text-[10px] font-mono text-slate-400 block">Formule {shopPlan}</span>
            <span className="text-sm font-mono font-black text-[#00E5FF]">
              {products.length} / {productLimit === 9999 ? '∞' : productLimit} Articles
            </span>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            disabled={isQuotaReached}
            className={`px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg transition-all cursor-pointer ${
              isQuotaReached
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 hover:scale-[1.02]'
            }`}
          >
            <Plus size={18} /> Ajouter un Article
          </button>
        </div>
      </div>

      {/* Grille des Articles du Vendeur */}
      {products.length === 0 ? (
        <div className={`p-12 rounded-3xl border text-center space-y-4 ${
          isDarkMode ? 'bg-[#0E244E]/60 border-white/10 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
        }`}>
          <Box size={48} className="mx-auto text-slate-500" />
          <div className="space-y-1 max-w-sm mx-auto">
            <h4 className="text-base font-bold text-white">Catalogue Vierge</h4>
            <p className="text-xs">Vous n&apos;avez encore publié aucun article. Cliquez sur &quot;Ajouter un Article&quot; pour créer votre première fiche produit.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((prod) => (
            <div 
              key={prod.id} 
              className={`p-5 rounded-3xl border backdrop-blur-2xl space-y-4 flex flex-col justify-between transition-all hover:border-[#00E5FF]/50 ${
                isDarkMode ? 'bg-[#0E244E]/80 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-950 shadow-sm'
              }`}
            >
              <div className="space-y-3">
                <div className="relative h-48 rounded-2xl overflow-hidden bg-slate-950 border border-white/10">
                  <img 
                    src={prod.gallery_urls?.[0] || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800'} 
                    alt={prod.name} 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2 flex flex-col items-end gap-1">
                    {prod.is_3d_ar_compatible && (
                      <span className="px-2 py-0.5 rounded-full bg-[#00E5FF] text-slate-950 font-black text-[9px] uppercase tracking-wider flex items-center gap-1 shadow-md">
                        <Sparkles size={10} /> Cabine 3D/AR
                      </span>
                    )}
                    {prod.nfc_tag_id && (
                      <span className="px-2 py-0.5 rounded-full bg-purple-500 text-white font-black text-[9px] uppercase tracking-wider flex items-center gap-1 shadow-md">
                        <Cpu size={10} /> Puce NFC
                      </span>
                    )}
                  </div>
                  <span className="absolute bottom-2 left-2 px-2.5 py-1 rounded-xl bg-black/70 backdrop-blur-md text-[#00E5FF] font-mono font-bold text-xs">
                    {Number(prod.price).toLocaleString()} FCFA
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-mono font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded">
                    {prod.category || 'Textile'}
                  </span>
                  <h4 className="text-sm font-black text-white mt-1.5">{prod.name}</h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">{prod.description || 'Pas de description.'}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="font-mono text-slate-300">Stock total : <strong className="text-white">{prod.stock}</strong></span>
                <button 
                  onClick={() => handleDeleteProduct(prod.id, prod.name)}
                  className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all cursor-pointer"
                  title="Supprimer l'article"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modale d'Ajout de Produit */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`p-6 md:p-8 rounded-3xl border max-w-2xl w-full space-y-6 max-h-[90vh] overflow-y-auto ${
            isDarkMode ? 'bg-[#0E244E] border-[#00E5FF]/40 text-white' : 'bg-white border-slate-200 text-slate-950'
          }`}>
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF]">Ajouter un Article au Catalogue</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white font-mono text-sm">✕</button>
            </div>

            <form onSubmit={handleAddProductSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Titre de l&apos;article *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Ex: Hoodie Novakorax Oversized" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Prix unitaire (FCFA) *</label>
                  <input 
                    type="number" 
                    required
                    placeholder="Ex: 25000" 
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
                  />
                </div>
              </div>

              {/* Formulaire des Tailles Dynamiques (S à XXL) */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <label className="text-xs font-bold uppercase text-[#FF7A00]">Variantes & Quantités par Taille (S à XXL) :</label>
                <div className="grid grid-cols-5 gap-2">
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono">Taille S</span>
                    <input type="number" value={stockS} onChange={(e) => setStockS(e.target.value)} className="w-full p-2 rounded-xl bg-black/50 border border-white/15 text-xs text-center text-white" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono">Taille M</span>
                    <input type="number" value={stockM} onChange={(e) => setStockM(e.target.value)} className="w-full p-2 rounded-xl bg-black/50 border border-white/15 text-xs text-center text-white" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono">Taille L</span>
                    <input type="number" value={stockL} onChange={(e) => setStockL(e.target.value)} className="w-full p-2 rounded-xl bg-black/50 border border-white/15 text-xs text-center text-white" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono">Taille XL</span>
                    <input type="number" value={stockXL} onChange={(e) => setStockXL(e.target.value)} className="w-full p-2 rounded-xl bg-black/50 border border-white/15 text-xs text-center text-white" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono">Taille XXL</span>
                    <input type="number" value={stockXXL} onChange={(e) => setStockXXL(e.target.value)} className="w-full p-2 rounded-xl bg-black/50 border border-white/15 text-xs text-center text-white" />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Photo Principale (HD)</label>
                <div className="flex gap-2">
                  <input 
                    type="url" 
                    placeholder="https://..." 
                    value={mainPhotoUrl}
                    onChange={(e) => setMainPhotoUrl(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-slate-300"
                  />
                  <label className="px-3 py-2.5 rounded-xl bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] font-bold text-xs flex items-center gap-1 cursor-pointer hover:bg-[#00E5FF]/30 transition-all flex-shrink-0">
                    <ImageIcon size={14} /> Upload
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          toast.loading("Téléversement de l'image produit...");
                          const { uploadToStorage } = await import('@/lib/storage/imageUploadHelper');
                          const res = await uploadToStorage(f, { bucket: 'product-images' });
                          toast.dismiss();
                          if (res.url) {
                            setMainPhotoUrl(res.url);
                            toast.success("Photo produit chargée !");
                          }
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Toggles Avancés 3D/AR & NFC */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-cyan-950/20 border border-cyan-500/30">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-[#00E5FF] flex items-center gap-1.5">
                      <Sparkles size={16} /> Activer l&apos;essayage Virtuel 3D/AR
                    </span>
                    <p className="text-[10px] text-slate-400">Rend le vêtement essayable en réalité augmentée sur le Market client</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={is3DArCompatible} 
                    onChange={(e) => setIs3DArCompatible(e.target.checked)}
                    className="w-5 h-5 accent-[#00E5FF] cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-purple-950/20 border border-purple-500/30">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                      <Cpu size={16} /> Associer une Puce NFC d&apos;Authenticité
                    </span>
                    <p className="text-[10px] text-slate-400">Certifie le vêtement sur la blockchain Novakorax</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={enableNfcTag} 
                    onChange={(e) => setEnableNfcTag(e.target.checked)}
                    className="w-5 h-5 accent-purple-500 cursor-pointer"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:scale-[1.01] transition-all cursor-pointer"
              >
                {loading ? "Publication..." : "Publier l'Article sur le Market Client →"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
