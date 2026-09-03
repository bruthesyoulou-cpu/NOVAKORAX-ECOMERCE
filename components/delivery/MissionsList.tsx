'use client';

import React from 'react';
import { Phone, MessageSquare, ExternalLink, Calendar, MapPin, Package, FileText, Printer, QrCode } from 'lucide-react';
import { triggerHapticClick } from '@/utils/haptic';

type Mission = {
  id: string;
  client: string;
  clientPhone: string;
  address: string;
  items: string;
  amount: string;
  eta?: string;
  status?: string;
};

type MissionsListProps = {
  missions: Mission[];
  selectedMissionId?: string | null;
  onSelectMission?: (mission: Mission) => void;
  onAcceptMission?: (mission: Mission) => void;
  onCall?: (mission: Mission) => void;
  onChat?: (mission: Mission) => void;
  onDownloadPDF?: (mission: Mission) => void;
  onPrintSystem?: (mission: Mission) => void;
  onPrintBluetooth?: (mission: Mission) => void;
  onVerify?: (mission: Mission) => void;
  onNavigateMap?: (address: string) => void;
  bluetoothConnected?: boolean;
};

export default function MissionsList({
  missions,
  selectedMissionId,
  onSelectMission,
  onAcceptMission,
  onCall,
  onChat,
  onDownloadPDF,
  onPrintSystem,
  onPrintBluetooth,
  onVerify,
  onNavigateMap,
  bluetoothConnected = false
}: MissionsListProps) {
  
  const handleAction = (callback: ((m: Mission) => void) | undefined, mission: Mission, e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHapticClick();
    if (callback) {
      callback(mission);
    }
  };

  const handleNavigateMap = (address: string, e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHapticClick();
    if (onNavigateMap) {
      onNavigateMap(address);
    } else {
      const query = encodeURIComponent(address);
      window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block px-1">
          Feuille de Route ({missions.length} arrêt{missions.length > 1 ? 's' : ''})
        </span>
      </div>

      <div className="space-y-3">
        {missions.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-white/5 border border-white/5 text-slate-400 text-xs">
            Aucune mission assignée en cours.
          </div>
        ) : (
          missions.map((mission) => {
            const isSelected = selectedMissionId === mission.id;
            return (
              <div
                key={mission.id}
                onClick={() => {
                  triggerHapticClick();
                  if (onSelectMission) onSelectMission(mission);
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-4 select-none ${
                  isSelected
                    ? 'bg-cyan-500/10 border-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.1)]'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="space-y-2 flex-1 w-full">
                  <div className="flex items-center justify-between sm:justify-start gap-3">
                    <span className="text-xs font-mono font-bold text-cyan-400">{mission.id}</span>
                    <h5 className="text-sm font-bold text-white truncate">{mission.client}</h5>
                    <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">{mission.clientPhone}</span>
                  </div>

                  <div className="space-y-1 text-xs text-slate-300">
                    <div className="flex items-start gap-1.5">
                      <MapPin size={14} className="text-[#FF7A00] mt-0.5 shrink-0" />
                      <p className="line-clamp-2">{mission.address}</p>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
                      <Package size={14} className="text-cyan-400 shrink-0" />
                      <span>{mission.items} • <b>{mission.amount}</b></span>
                    </div>
                  </div>

                  {mission.eta && (
                    <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-mono text-cyan-300">
                      <Calendar size={11} />
                      <span>ETA : {mission.eta}</span>
                    </div>
                  )}
                </div>

                {/* Boutons d'actions - Affichés et actifs pour l'élément sélectionné */}
                {isSelected && (
                  <div className="flex items-center gap-2 flex-wrap border-t border-white/10 pt-3 w-full">
                    
                    {/* Action Principale : Accepter (si en attente) */}
                    {mission.status === 'pending' && onAcceptMission && (
                      <button
                        onClick={(e) => handleAction(onAcceptMission, mission, e)}
                        className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 text-white font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] mb-2 sm:mb-0"
                      >
                        Accepter la Course
                      </button>
                    )}

                    {/* Action 1 : Appeler le client */}
                    <button
                      onClick={(e) => handleAction(onCall, mission, e)}
                      className="p-2.5 rounded-xl bg-white/5 text-slate-300 hover:bg-cyan-500/20 hover:text-cyan-400 border border-white/5 transition-all cursor-pointer"
                      title="Appeler le client"
                    >
                      <Phone size={15} />
                    </button>

                    {/* Action 2 : Chat intégré */}
                    <button
                      onClick={(e) => handleAction(onChat, mission, e)}
                      className="p-2.5 rounded-xl bg-white/5 text-slate-300 hover:bg-cyan-500/20 hover:text-cyan-400 border border-white/5 transition-all cursor-pointer"
                      title="Chat sécurisé"
                    >
                      <MessageSquare size={15} />
                    </button>

                    {/* Action 3 : Facture PDF */}
                    <button
                      onClick={(e) => handleAction(onDownloadPDF, mission, e)}
                      className="p-2.5 rounded-xl bg-white/5 text-slate-300 hover:bg-cyan-500/20 hover:text-cyan-400 border border-white/5 transition-all cursor-pointer"
                      title="Télécharger Facture PDF"
                    >
                      <FileText size={15} />
                    </button>

                    {/* Action 4 : Itinéraire externe */}
                    <button
                      onClick={(e) => handleNavigateMap(mission.address, e)}
                      className="p-2.5 rounded-xl bg-white/5 text-slate-300 hover:bg-cyan-500/20 hover:text-cyan-400 border border-white/5 transition-all cursor-pointer"
                      title="Itinéraire Maps"
                    >
                      <ExternalLink size={15} />
                    </button>

                    {/* Action 5 : Impression système */}
                    <button
                      onClick={(e) => handleAction(onPrintSystem, mission, e)}
                      className="p-2.5 rounded-xl bg-white/5 text-slate-300 hover:bg-cyan-500/20 hover:text-cyan-400 border border-white/5 transition-all cursor-pointer"
                      title="Imprimer le ticket"
                    >
                      <Printer size={15} />
                    </button>

                    {/* Action 6 : Impression Bluetooth thermique */}
                    {bluetoothConnected && onPrintBluetooth && (
                      <button
                        onClick={(e) => handleAction(onPrintBluetooth, mission, e)}
                        className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20 transition-all cursor-pointer animate-pulse"
                        title="Imprimer via Bluetooth (ESC/POS)"
                      >
                        🖨️
                      </button>
                    )}

                    {/* Action 7 : Valider la livraison */}
                    <button
                      onClick={(e) => handleAction(onVerify, mission, e)}
                      className="flex-1 px-3 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-emerald-500 text-slate-950 font-black text-[10px] uppercase tracking-wider shadow-md hover:opacity-90 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <QrCode size={13} /> Valider
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
