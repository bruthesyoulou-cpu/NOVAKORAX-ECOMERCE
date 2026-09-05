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
  showDetails: boolean;
}

export default class AppErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    showDetails: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, showDetails: false };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("💥 Crash React capturé par AppErrorBoundary :", error, errorInfo);
    
    // Loguer l'erreur en tâche de fond dans Supabase audit_logs pour la supervision Admin
    this.logErrorToAuditLogs(error, errorInfo);
  }

  private async logErrorToAuditLogs(error: Error, errorInfo: ErrorInfo) {
    try {
      if (typeof window === 'undefined') return;
      const userSession = localStorage.getItem("novakorax_user_session");
      let currentUser = "Client Visiteur";
      if (userSession) {
        try {
          currentUser = JSON.parse(userSession).email || currentUser;
        } catch {}
      }

      // Toujours persister dans l'historique d'incidents local sécurisé
      try {
        const incidents = JSON.parse(localStorage.getItem('novakorax_system_incidents') || '[]');
        incidents.push({
          timestamp: new Date().toISOString(),
          message: error.message,
          stack: error.stack,
          componentStack: errorInfo.componentStack,
          user: currentUser
        });
        localStorage.setItem('novakorax_system_incidents', JSON.stringify(incidents.slice(-30)));
      } catch {}

      if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return;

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
    } catch {
      // Fallback silencieux absolu
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, showDetails: false });
  };

  private handleRepairAndReload = () => {
    if (typeof window !== 'undefined') {
      try {
        // Purge des clés de cache transitoires potentiellement corrompues
        const keysToClean = [
          'novakorax_system_incidents',
          'novakorax_boot_done',
          'novakorax_show_login_splash',
          'novakorax_show_logout_splash',
          'novakorax_maintenance_mode'
        ];
        keysToClean.forEach(k => sessionStorage.removeItem(k));
        
        // Assurer une session saine si le JSON était corrompu
        const currentSession = localStorage.getItem('novakorax_user_session');
        if (currentSession) {
          try {
            JSON.parse(currentSession);
          } catch {
            localStorage.setItem('novakorax_user_session', JSON.stringify({
              email: 'client@novakorax.com',
              name: 'Acheteur Novakorax',
              role: 'client'
            }));
          }
        }
      } catch (_) {}
      window.location.reload();
    }
  };

  private handleHardReset = () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch (_) {}
      window.location.href = '/';
    }
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-[320px] w-full max-w-2xl mx-auto my-6 p-6 rounded-3xl border border-rose-500/30 bg-black/60 shadow-[0_10px_40px_rgba(244,63,94,0.15)] backdrop-blur-2xl text-left space-y-4 animate-fadeIn">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.3)]">
                <ShieldAlert size={24} className="animate-pulse" />
              </div>
              <div>
                <h4 className="text-sm font-black uppercase text-white tracking-wider flex items-center gap-2">
                  Module momentanément indisponible
                  <span className="px-2 py-0.5 rounded-full text-[9px] bg-rose-500/20 text-rose-300 border border-rose-500/30 font-mono">
                    Sentinelle Active
                  </span>
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Une exception d'interface a été isolée et sécurisée pour empêcher le crash global de l'application.
                </p>
              </div>
            </div>
          </div>

          {/* Boutons d'action et auto-réparation */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-white/5">
            <button
              onClick={this.handleReset}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:opacity-90 text-slate-950 font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 shadow-[0_0_15px_rgba(244,63,94,0.3)]"
            >
              <RotateCcw size={13} /> Réessayer le chargement
            </button>

            <button
              onClick={this.handleRepairAndReload}
              className="px-3.5 py-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold text-xs transition-all cursor-pointer flex items-center gap-1.5"
            >
              🛠️ Réparer & Recharger
            </button>

            <button
              onClick={() => this.setState(prev => ({ showDetails: !prev.showDetails }))}
              className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 font-bold text-xs transition-all cursor-pointer flex items-center gap-1.5"
            >
              🔍 {this.state.showDetails ? 'Masquer détails' : 'Détails de l\'erreur'}
            </button>
          </div>

          {/* Diagnostic technique dépliable */}
          {this.state.showDetails && this.state.error && (
            <div className="mt-3 p-4 rounded-2xl bg-slate-950/80 border border-rose-500/20 font-mono text-[11px] text-rose-300/90 overflow-x-auto space-y-2">
              <div className="font-bold text-white flex items-center justify-between">
                <span>Rapport d'incident technique :</span>
                <button
                  onClick={this.handleHardReset}
                  className="text-[10px] text-amber-400 hover:underline cursor-pointer font-sans"
                >
                  ⚠️ Réinitialisation usine (Clear all)
                </button>
              </div>
              <p className="text-rose-400 font-bold">{this.state.error.name}: {this.state.error.message}</p>
              {this.state.error.stack && (
                <pre className="text-[10px] text-slate-400 whitespace-pre-wrap max-h-36 overflow-y-auto leading-relaxed">
                  {this.state.error.stack}
                </pre>
              )}
            </div>
          )}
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
