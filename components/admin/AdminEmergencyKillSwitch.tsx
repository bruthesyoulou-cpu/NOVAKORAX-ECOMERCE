"use client";

import React, { useState, useEffect } from "react";
import { ShieldAlert, Zap, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/utils/supabaseClient";
import { RealtimeSocketPool } from "@/utils/realtimePool";

interface AdminEmergencyKillSwitchProps {
  isDarkMode?: boolean;
}

export default function AdminEmergencyKillSwitch({
  isDarkMode = true,
}: AdminEmergencyKillSwitchProps) {
  const [locked, setLocked] = useState(false);
  const [clickStep, setClickStep] = useState<0 | 1 | 2>(0);
  const [isLoading, setIsLoading] = useState(false);

  // Charger l'état actuel depuis Supabase
  useEffect(() => {
    const fetchLockState = async () => {
      try {
        const { data, error } = await supabase
          .from("platform_system_state")
          .select("emergency_lock")
          .eq("id", 1)
          .single();
        if (!error && data) {
          setLocked(data.emergency_lock);
        }
      } catch (err) {
        console.error("Erreur de récupération du verrou d'urgence", err);
      }
    };
    fetchLockState();
  }, []);

  // Réinitialiser le geste de double confirmation après 3 secondes d'inactivité
  useEffect(() => {
    if (clickStep > 0) {
      const timer = setTimeout(() => {
        setClickStep(0);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [clickStep]);

  const handleTriggerLockdown = async () => {
    setIsLoading(true);
    const newLockState = !locked;
    try {
      // 1. Mettre à jour l'état dans Supabase
      const { error } = await supabase
        .from("platform_system_state")
        .update({ emergency_lock: newLockState })
        .eq("id", 1);

      if (error) throw error;

      // 2. Diffuser l'événement Realtime
      const channel = RealtimeSocketPool.acquireChannel("system:emergency_lock");
      await channel.send({
        type: "broadcast",
        event: "lock_trigger",
        payload: { locked: newLockState },
      });
      RealtimeSocketPool.releaseChannel("system:emergency_lock");

      setLocked(newLockState);
      setClickStep(0);

      toast.warning(
        newLockState
          ? "🚨 VERROUILLAGE D'URGENCE GLOBAL ACTIVÉ ! Toutes les sessions de la plateforme sont gelées."
          : "✅ Plateforme déverrouillée avec succès."
      );
    } catch (err: any) {
      console.error("Erreur de modification du verrou d'urgence", err);
      toast.error(`Erreur d'exécution : ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGestureClick = () => {
    if (isLoading) return;

    if (clickStep === 0) {
      setClickStep(1);
      toast.info("⚠️ [1/2] Cliquez à nouveau dans les 3s pour valider l'arrêt d'urgence.");
    } else if (clickStep === 1) {
      // Double confirmation validée
      handleTriggerLockdown();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[60] flex flex-col items-end gap-2 animate-fadeIn">
      {/* Indication visuelle de double validation */}
      {clickStep === 1 && (
        <div className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-lg border border-amber-400 animate-pulse flex items-center gap-1.5">
          <AlertTriangle size={12} /> Confirmation requise
        </div>
      )}

      {/* Bouton d'urgence principal */}
      <button
        onClick={handleGestureClick}
        disabled={isLoading}
        className={[
          "flex items-center justify-center rounded-full shadow-2xl transition-all duration-300 transform active:scale-95 shrink-0 border relative",
          "w-14 h-14",
          "touch-manipulation cursor-pointer",
          // Clignotement si activé / rouge si en attente / orange si cliqué 1 fois
          clickStep === 1
            ? "bg-amber-500 border-amber-400 text-slate-950 animate-bounce scale-110"
            : locked
            ? "bg-rose-600 border-rose-500 text-white animate-pulse shadow-[0_0_25px_rgba(244,63,94,0.6)]"
            : "bg-red-700/80 hover:bg-red-700 border-red-500 text-red-100 shadow-[0_0_20px_rgba(239,68,68,0.3)] hover:scale-105",
        ]
          .filter(Boolean)
          .join(" ")}
        title={locked ? "Déverrouiller le système" : "Arrêt d'urgence global"}
      >
        {locked ? <Zap size={22} className="animate-spin" /> : <ShieldAlert size={22} />}
      </button>
    </div>
  );
}
