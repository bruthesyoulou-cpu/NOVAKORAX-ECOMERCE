"use client";

import { useState, useEffect } from "react";
import { RealtimeSocketPool } from "@/utils/realtimePool";

export type ModuleStatus = "active" | "maintenance";

export interface PlatformModulesState {
  market: ModuleStatus;
  collaborative_cart: ModuleStatus;
  ar_virtual_fitting: ModuleStatus;
  live_shopping: ModuleStatus;
  vendor_hub: ModuleStatus;
  global_kill_switch: boolean;
}

const INITIAL_STATE: PlatformModulesState = {
  market: "active",
  collaborative_cart: "active",
  ar_virtual_fitting: "active",
  live_shopping: "active",
  vendor_hub: "active",
  global_kill_switch: false,
};

export function usePlatformModuleControl() {
  const [modulesState, setModulesState] = useState<PlatformModulesState>(INITIAL_STATE);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    // 1. Détection de connectivité réseau standard
    const handleOnline = () => {
      setIsOffline(false);
      // Rétablir l'état
    };
    const handleOffline = () => {
      setIsOffline(true);
      // Optionnel : Passer les briques sensibles en mode sécurité locale
      setModulesState((prev) => ({
        ...prev,
        collaborative_cart: "maintenance", // Impossible de synchroniser sans réseau
      }));
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // 2. Raccordement Supabase Realtime pour system:module_control
    let channel: any = null;
    try {
      channel = RealtimeSocketPool.acquireChannel("system:module_control");

      channel.on("broadcast", { event: "status_update" }, (payload: any) => {
        if (payload?.payload) {
          setModulesState((prev) => ({
            ...prev,
            ...payload.payload,
          }));
        }
      });
      
      // S'inscrire à l'état initial d'arrêt d'urgence global
      channel.on("broadcast", { event: "lock_trigger" }, (payload: any) => {
        if (payload?.payload) {
          setModulesState((prev) => ({
            ...prev,
            global_kill_switch: payload.payload.locked,
          }));
        }
      });

    } catch (err) {
      console.error("Impossible de s'abonner au canal de contrôle des modules :", err);
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      if (channel) {
        RealtimeSocketPool.releaseChannel("system:module_control");
      }
    };
  }, []);

  return {
    modulesState,
    isOffline,
    isModuleActive: (moduleName: keyof Omit<PlatformModulesState, "global_kill_switch">) => {
      if (modulesState.global_kill_switch) return false;
      return modulesState[moduleName] === "active";
    },
  };
}
