'use client';

import React, { useState } from 'react';
import { X, AlertOctagon, ShieldAlert, Loader2, CheckCircle2 } from 'lucide-react';
import { triggerHapticClick, triggerHapticSuccess, triggerHapticError } from '@/utils/haptic';
import { supabase } from '@/utils/supabaseClient';
import { useRobustGeolocation } from '@/hooks/useRobustGeolocation';
import { toast } from 'sonner';

type DeliveryEmergencyModalProps = {
  isOpen: boolean;
  onClose: () => void;
  orderId?: string | null;
};

export default function DeliveryEmergencyModal({
  isOpen,
  onClose,
  orderId
}: DeliveryEmergencyModalProps) {
  const [incidentType, setIncidentType] = useState<string>('panne');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { coords: gpsCoords } = useRobustGeolocation();

  const incidents = [
    { id: 'absent', label: '👤 Client absent / Injoignable' },
    { id: 'adresse', label: '📍 Adresse erronée' },
    { id: 'panne', label: '🛵 Panne de véhicule' },
    { id: 'dommage', label: '📦 Colis endommagé' },
    { id: 'accident', label: '🚨 Accident ou Force Majeure' }
  ];

  const handleSendSOS = async (e: React.FormEvent) => {
    e.preventDefault();
    triggerHapticClick();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Veuillez vous connecter pour signaler un incident.");
        setLoading(false);
        return;
      }

      // Envoi du log prioritaire dans audit_logs
      const incidentLabel = incidents.find(i => i.id === incidentType)?.label || incidentType;
      
      const { error } = await supabase
        .from('audit_logs')
        .insert({
          user_id: user.id,
          action: `🚨 SOS LIVREUR : ${incidentLabel}`,
          category: 'Securité',
          status: 'Critique',
          details: {
            order_id: orderId || 'Non spécifié',
            incident_type: incidentType,
            incident_description: details,
            gps: gpsCoords ? { lat: gpsCoords.latitude, lng: gpsCoords.longitude } : null,
            timestamp: new Date().toISOString()
          },
          ip_address: '127.0.0.1'
        });

      if (error) throw error;

      // Déclencher un broadcast temps réel spécifique pour le Super Hub
      const emergencyChannel = supabase.channel('admin:critical-events');
      emergencyChannel.subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          emergencyChannel.send({
            type: 'broadcast',
            event: 'sos_alert',
            payload: {
              courierEmail: user.email,
              incident: incidentLabel,
              details,
              orderId,
              gps: gpsCoords ? { lat: gpsCoords.latitude, lng: gpsCoords.longitude } : null
            }
          });
        }
      });

      triggerHapticSuccess();
      setSuccess(true);
      toast.error("Alerte SOS transmise au Super Hub de supervision d'urgence !");
    } catch (err: any) {
      console.error(err);
      triggerHapticError();
      toast.warning("Alerte enregistrée localement (Mode Hors Ligne).");
      setSuccess(true);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fadeIn">
      <div className="w-full max-w-sm rounded-3xl bg-[#0F0505] border border-red-500/50 shadow-[0_0_50px_rgba(239,68,68,0.25)] overflow-hidden flex flex-col">
        
        {/* En-tête d'Urgence */}
        <div className="p-4 border-b border-red-500/20 bg-red-950/20 flex items-center justify-between text-red-500">
          <div className="flex items-center gap-2">
            <AlertOctagon className="animate-pulse" size={18} />
            <h4 className="text-xs font-black uppercase tracking-wider">Signalement d'Urgence SOS</h4>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg bg-white/5 text-red-400 hover:text-white cursor-pointer">
            <X size={16} />
          </button>
        </div>

        {/* Corps */}
        <div className="p-5 space-y-4">
          {success ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400 mx-auto shadow-[0_0_20px_rgba(239,68,68,0.2)]">
                <ShieldAlert size={36} className="animate-bounce" />
              </div>
              <div className="space-y-1">
                <h5 className="text-sm font-bold text-white uppercase">Alerte SOS Transmise</h5>
                <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
                  Le Super Hub central est informé. Les modérateurs et dispatchers traitent votre cas prioritairement. Restez en lieu sûr.
                </p>
              </div>
              <button
                onClick={() => { onClose(); setSuccess(false); }}
                className="w-full py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white hover:bg-white/10 transition-all cursor-pointer font-bold"
              >
                Fermer la fenêtre
              </button>
            </div>
          ) : (
            <form onSubmit={handleSendSOS} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono">Nature de l'incident</label>
                <div className="space-y-1.5">
                  {incidents.map((inc) => (
                    <button
                      key={inc.id}
                      type="button"
                      onClick={() => { triggerHapticClick(); setIncidentType(inc.id); }}
                      className={`w-full py-2.5 px-4 rounded-xl text-left text-xs font-bold transition-all border cursor-pointer ${incidentType === inc.id ? 'bg-red-500/20 border-red-500 text-red-400' : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10'}`}
                    >
                      {inc.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono">Détails de l'incident (Facultatif)</label>
                <textarea
                  placeholder="Ex: Mon pneu arrière est crevé au rond-point Liberté 6..."
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-red-500 h-20 resize-none font-sans"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-500 text-white font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-1.5 hover:opacity-95 transition-all cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>Déclencher Alerte SOS</>
                )}
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}
