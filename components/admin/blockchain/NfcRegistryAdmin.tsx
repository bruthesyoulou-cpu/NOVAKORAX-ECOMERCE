'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Cpu, PlusCircle, ScanBarcode } from 'lucide-react';

export default function NfcRegistryAdmin() {
  const [tags, setTags] = useState<any[]>([]);
  const [isMinting, setIsMinting] = useState(false);
  const [formData, setFormData] = useState({ uid: '', serial: '', product_id: '' });

  useEffect(() => {
    fetchTags();
  }, []);

  const fetchTags = async () => {
    try {
      const { data, error } = await supabase
        .from('nfc_tags_registry')
        .select('*, products(title)')
        .order('created_at', { ascending: false });
      
      if (!error && data) {
        setTags(data);
      }
    } catch (err) {}
  };

  const handleMint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.uid || !formData.serial) return;
    
    setIsMinting(true);
    try {
      const { error } = await supabase.from('nfc_tags_registry').insert({
        nfc_uid: formData.uid,
        serial_number: formData.serial,
        product_id: formData.product_id || null,
        status: 'Disponible'
      });
      
      if (!error) {
        toast.success("🔗 Puce NFC associée et ajoutée au registre !");
        setFormData({ uid: '', serial: '', product_id: '' });
        fetchTags();
      } else {
        toast.error(`Erreur: ${error.message}`);
      }
    } catch (err) {} finally {
      setIsMinting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3 mb-6 bg-black/40 p-4 rounded-2xl border border-white/10 text-amber-500">
        <div className="p-3 bg-amber-500/20 rounded-xl">
          <Cpu size={24} />
        </div>
        <div>
          <h3 className="text-lg font-black uppercase">Puces NFC & Registre</h3>
          <p className="text-xs text-slate-400">Inventaire physique des tags, compteurs de scans et liaisons produits.</p>
        </div>
      </div>

      <form onSubmit={handleMint} className="p-5 bg-black/40 border border-white/10 rounded-2xl space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
          <PlusCircle size={16} /> Lier une nouvelle puce NFC
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input type="text" placeholder="UID Matériel (ex: 04:A1:...)" value={formData.uid} onChange={e => setFormData({...formData, uid: e.target.value})} className="px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none font-mono focus:border-amber-500" required />
          <input type="text" placeholder="Numéro de Série" value={formData.serial} onChange={e => setFormData({...formData, serial: e.target.value})} className="px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-amber-500" required />
          <input type="text" placeholder="ID Produit (optionnel)" value={formData.product_id} onChange={e => setFormData({...formData, product_id: e.target.value})} className="px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-amber-500" />
        </div>
        <button type="submit" disabled={isMinting} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-700 text-white font-black text-xs uppercase tracking-wider hover:opacity-90 disabled:opacity-50">
          {isMinting ? 'Association...' : '🔗 Associer la puce'}
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {tags.map(t => (
          <div key={t.id} className="p-4 bg-black/50 border border-white/10 rounded-2xl flex flex-col justify-between">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h5 className="font-bold text-sm text-white">{t.serial_number}</h5>
                <p className="text-[10px] font-mono text-slate-500">UID: {t.nfc_uid}</p>
              </div>
              <span className={`px-2 py-1 rounded text-[9px] font-black uppercase ${
                t.status === 'Revendiqué' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              }`}>
                {t.status}
              </span>
            </div>
            
            <div className="mt-3 pt-3 border-t border-white/10 flex justify-between items-center text-xs">
              <span className="text-slate-400 font-bold truncate pr-4">
                Liaison : {t.products?.title || 'Aucune (Produit Générique)'}
              </span>
              <span className="flex items-center gap-1.5 text-cyan-400 bg-cyan-500/10 px-2 py-1 rounded-lg">
                <ScanBarcode size={14} /> {t.scan_count || 0} scans
              </span>
            </div>
          </div>
        ))}
        {tags.length === 0 && (
          <div className="col-span-full p-8 text-center border border-dashed border-white/20 rounded-2xl text-slate-500 text-sm">
            Aucune puce NFC enregistrée.
          </div>
        )}
      </div>
    </div>
  );
}
