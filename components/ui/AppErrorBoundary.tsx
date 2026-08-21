"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RotateCcw, ShieldAlert } from "lucide-react";
import { supabase } from "@/utils/supabaseClient";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class AppErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("💥 Crash React capturé par AppErrorBoundary :", error, errorInfo);
    
    // Loguer l'erreur en tâche de fond dans Supabase audit_logs pour la supervision Admin
    this.logErrorToAuditLogs(error, errorInfo);
  }

  private async logErrorToAuditLogs(error: Error, errorInfo: ErrorInfo) {
    try {
      const userSession = localStorage.getItem("novakorax_user_session");
      let currentUser = "Client Visiteur";
      if (userSession) {
        try {
          currentUser = JSON.parse(userSession).email || currentUser;
        } catch {}
      }

      await supabase.from("audit_logs").insert({
        admin: "SYSTÈME CRASH SHIELD",
        action: `Crash d'interface capturé : ${error.message}`,
        category: "Sécurité",
        status: "Alerte",
        details: {
          componentStack: errorInfo.componentStack,
          errorName: error.name,
          errorMessage: error.message,
          user: currentUser,
        },
      });
    } catch (err) {
      console.warn("Impossible d'écrire le journal d'audit de crash :", err);
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="p-6 rounded-3xl border border-rose-500/30 bg-rose-500/5 text-left space-y-4 shadow-xl backdrop-blur-md animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-rose-500/10 text-rose-500 border border-rose-500/20">
              <ShieldAlert size={20} className="animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase text-white tracking-wider">
                Module momentanément indisponible
              </h4>
              <p className="text-[11px] text-slate-400">
                Une exception d'interface a été isolée et signalée au support Novakorax.
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={this.handleReset}
              className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <RotateCcw size={12} /> Réessayer le chargement
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Fallbacks de repli spécifiques et discrets demandés dans le prompt
export function ARFallbackView() {
  return (
    <div className="p-4 rounded-2xl border border-[#FF7A00]/20 bg-amber-500/5 text-xs text-amber-400 font-semibold flex items-center gap-2">
      <AlertTriangle size={14} className="shrink-0" />
      <span>L'essai virtuel 3D AR est momentanément en maintenance. Vous pouvez toujours commander cet article.</span>
    </div>
  );
}

export function LiveFallbackView() {
  return (
    <div className="p-5 rounded-2xl border border-red-500/20 bg-red-500/5 text-xs text-red-400 font-semibold flex flex-col items-center justify-center text-center space-y-2 py-8">
      <ShieldAlert size={20} className="text-red-500 animate-pulse" />
      <span className="font-black uppercase tracking-wider text-white">Difficultés Techniques Directes</span>
      <span className="text-[11px] text-slate-400">Le streaming en direct rencontre des perturbations réseau. Nos équipes résolvent le problème.</span>
    </div>
  );
}

export function CartFallbackView() {
  return (
    <div className="p-5 rounded-2xl border border-[#00E5FF]/20 bg-cyan-500/5 text-xs text-cyan-400 font-semibold flex flex-col items-center justify-center text-center space-y-2 py-8">
      <AlertTriangle size={20} className="text-[#00E5FF]" />
      <span className="font-black uppercase tracking-wider text-white">Mode Hors-Ligne Temporaire</span>
      <span className="text-[11px] text-slate-400">Le panier collaboratif en temps réel est indisponible. Vos achats locaux restent actifs et modifiables.</span>
    </div>
  );
}
