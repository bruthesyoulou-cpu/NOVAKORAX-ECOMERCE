'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { UserCheck, Eye, FileText, CheckCircle2, XCircle } from 'lucide-react';

type Courier = {
  id: string;
  email: string;
  id_type: string;
  id_image_url: string;
  status: string;
  created_at: string;
};

export default function CourierKycValidationCard() {
  const [pendingCouriers, setPendingCouriers] = useState<Courier[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    fetchPendingCouriers();
  }, []);

  const fetchPendingCouriers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('couriers')
        .select('*')
        .eq('status', 'pending');
      
      if (data && !error) {
        setPendingCouriers(data as Courier[]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleValidateCourier = async (courierId: string, approve: boolean) => {
    setProcessingId(courierId);
    toast.info(approve ? "Validation de l'identité en cours..." : "Rejet du dossier...");

    try {
      const { data: { user } } = await supabase.auth.getUser();
      const adminId = user?.id || '00000000-0000-0000-0000-000000000000';

      if (approve) {
        const { error } = await supabase.rpc('approve_courier_identity', { 
          p_courier_id: courierId, 
          p_admin_id: adminId 
        });

        if (!error) {
          toast.success("✅ Livreur validé avec succès ! Accès aux tournées accordé.");
        } else {
          throw error;
        }
      } else {
        // En cas de rejet, on met simplement à jour le statut
        const { error } = await supabase
          .from('couriers')
          .update({ status: 'rejected' })
          .eq('id', courierId);
          
        if (!error) {
          toast.success("❌ Demande rejetée.");
        } else {
          throw error;
        }
      }

      await fetchPendingCouriers();
    } catch (err: any) {
      toast.error(`Échec de l'opération: ${err.message || 'Erreur inconnue'}`);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="p-6 rounded-3xl bg-[#0A1F44]/90 border border-cyan-500/35 backdrop-blur-xl space-y-6 shadow-[0_0_30px_rgba(0,229,255,0.15)]">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-[0_0_15px_rgba(0,229,255,0.3)]">
            <UserCheck size={22} />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-white">Card 22 • Validation Identités Livreurs</h3>
            <p className="text-[10px] text-cyan-400 font-mono">Réception des dossiers d'identité & activation des comptes terrain</p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-mono font-bold border border-cyan-500/30">
          {pendingCouriers.length} en attente
        </span>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-10 space-y-2 bg-black/20 rounded-2xl border border-white/5 animate-pulse">
            <p className="text-xs text-slate-400">Interrogation de la base de données...</p>
          </div>
        ) : pendingCouriers.length === 0 ? (
          <div className="text-center py-10 space-y-2 bg-black/20 rounded-2xl border border-white/5">
            <UserCheck size={32} className="mx-auto text-slate-500" />
            <p className="text-xs text-slate-400">Aucun livreur n'a soumis sa pièce d'identité pour le moment.</p>
            <p className="text-[10px] text-cyan-400/80 font-mono">Les inscriptions de l'app livreur apparaîtront ici en temps réel.</p>
          </div>
        ) : (
          pendingCouriers.map((courier) => (
            <div key={courier.id} className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div 
                  className="w-14 h-14 rounded-xl bg-white/5 border border-cyan-500/30 overflow-hidden flex items-center justify-center relative group cursor-pointer" 
                  onClick={() => setSelectedImage(courier.id_image_url)}
                >
                  {courier.id_image_url ? (
                    <>
                      <img src={courier.id_image_url} alt="ID" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Eye size={16} className="text-cyan-400" />
                      </div>
                    </>
                  ) : (
                    <FileText size={20} className="text-cyan-400" />
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{courier.email}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 uppercase font-bold">{courier.id_type || 'CNI'}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono">Reçu le : {new Date(courier.created_at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={() => setSelectedImage(courier.id_image_url)}
                  className="px-3 py-2 rounded-xl bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Eye size={14} /> Voir ID
                </button>
                <button
                  onClick={() => handleValidateCourier(courier.id, true)}
                  disabled={processingId === courier.id}
                  className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-emerald-500/10 disabled:opacity-50"
                >
                  <CheckCircle2 size={14} /> {processingId === courier.id ? '...' : 'Valider le Coursier'}
                </button>
                <button
                  onClick={() => handleValidateCourier(courier.id, false)}
                  disabled={processingId === courier.id}
                  className="px-4 py-2 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400 hover:bg-red-500/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                >
                  <XCircle size={14} /> Rejeter
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fadeIn" onClick={() => setSelectedImage(null)}>
          <div className="relative max-w-lg w-full p-5 rounded-3xl bg-[#0A1F44] border border-cyan-500/40 space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h4 className="text-xs font-black uppercase text-cyan-400 tracking-wider">Contrôle de la Pièce d'Identité</h4>
              <button onClick={() => setSelectedImage(null)} className="p-1.5 rounded-xl bg-white/5 text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>
            <div className="rounded-2xl overflow-hidden border border-cyan-500/30 bg-black p-2 flex justify-center min-h-[200px]">
              {selectedImage.startsWith('http') || selectedImage.startsWith('data:') ? (
                <img src={selectedImage} alt="ID Zoom" className="max-h-[60vh] object-contain rounded-xl" />
              ) : (
                <div className="flex items-center justify-center flex-col gap-2 text-slate-500">
                  <FileText size={48} />
                  <span className="text-xs font-mono">Aucune image valide trouvée</span>
                </div>
              )}
            </div>
            <p className="text-[10px] text-slate-400 text-center font-mono">Vérifiez les informations officielles avant de valider l'accès du livreur.</p>
          </div>
        </div>
      )}
    </div>
  );
}
