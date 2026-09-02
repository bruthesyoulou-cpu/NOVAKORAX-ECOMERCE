'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Camera, FileText, UploadCloud, Link } from 'lucide-react';

export default function FhtProofReportsAdmin() {
  const [proofs, setProofs] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  
  const [selectedEventId, setSelectedEventId] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [proofType, setProofType] = useState('photo');
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    fetchProofs();
    fetchEvents();
  }, []);

  const fetchProofs = async () => {
    try {
      const { data, error } = await supabase
        .from('fht_field_proof_reports')
        .select('*, fht_impact_events(title)')
        .order('created_at', { ascending: false });
        
      if (!error && data) {
        setProofs(data);
      }
    } catch (err) {}
  };

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('fht_impact_events')
        .select('id, title')
        .order('created_at', { ascending: false });
      if (!error && data) setEvents(data);
    } catch (err) {}
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId || !proofUrl) return;

    setIsUploading(true);
    try {
      const { error } = await supabase.from('fht_field_proof_reports').insert({
        event_id: selectedEventId,
        media_url: proofUrl,
        media_type: proofType
      });

      if (!error) {
        toast.success("Preuve terrain enregistrée !");
        setProofUrl('');
        fetchProofs();
      } else {
        toast.error(`Erreur: ${error.message}`);
      }
    } catch (err) {} finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Upload Form */}
      <form onSubmit={handleUpload} className="p-6 rounded-2xl bg-black/40 border border-emerald-500/30 space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-2">
          <UploadCloud size={16} /> Ajouter une Preuve Terrain (Photo/PDF)
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select 
            value={selectedEventId} onChange={e => setSelectedEventId(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-emerald-500" required
          >
            <option value="" className="bg-slate-900">-- Sélectionner le Jalon --</option>
            {events.map(ev => <option key={ev.id} value={ev.id} className="bg-slate-900">{ev.title}</option>)}
          </select>

          <select 
            value={proofType} onChange={e => setProofType(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-emerald-500"
          >
            <option value="photo" className="bg-slate-900">Photo / Image</option>
            <option value="pdf" className="bg-slate-900">Rapport PDF / Facture</option>
            <option value="video" className="bg-slate-900">Vidéo courte</option>
          </select>

          <input 
            type="text" placeholder="URL du média (depuis le bucket Supabase)..." value={proofUrl} onChange={e => setProofUrl(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-emerald-500 font-mono" required
          />
        </div>

        <button type="submit" disabled={isUploading} className="px-6 py-3 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all flex items-center gap-2">
          <Camera size={16} /> {isUploading ? 'Traitement...' : 'Publier la Preuve'}
        </button>
      </form>

      {/* Galerie des Preuves */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {proofs.map(proof => (
          <div key={proof.id} className="relative group rounded-2xl overflow-hidden border border-white/10 bg-black/50 aspect-square flex flex-col justify-end p-3">
            {/* Background image preview if photo, otherwise fallback */}
            {proof.media_type === 'photo' ? (
              <div 
                className="absolute inset-0 bg-cover bg-center opacity-60 group-hover:opacity-100 transition-opacity"
                style={{ backgroundImage: `url(${proof.media_url})` }}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center opacity-40">
                <FileText size={48} className="text-emerald-500" />
              </div>
            )}
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />
            
            <div className="relative z-10">
              <span className="px-2 py-0.5 rounded text-[8px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 mb-1 inline-block">
                {proof.media_type}
              </span>
              <p className="text-[10px] font-bold text-white line-clamp-2">
                {proof.fht_impact_events?.title || 'Événement inconnu'}
              </p>
              <a href={proof.media_url} target="_blank" rel="noreferrer" className="mt-2 text-[10px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-mono">
                <Link size={10} /> Voir le fichier original
              </a>
            </div>
          </div>
        ))}
        {proofs.length === 0 && (
          <div className="col-span-full p-8 text-center border border-dashed border-white/20 rounded-2xl text-slate-500 text-sm">
            Aucune preuve terrain publiée.
          </div>
        )}
      </div>
    </div>
  );
}
