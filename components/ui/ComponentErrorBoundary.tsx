"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { ShieldAlert, RotateCcw, Sparkles } from "lucide-react";
import { supabase } from "@/utils/supabaseClient";

interface ComponentErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
  fallback?: ReactNode;
  componentName?: string;
}

interface ComponentErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  isFixing: boolean;
}

export default class ComponentErrorBoundary extends Component<
  ComponentErrorBoundaryProps,
  ComponentErrorBoundaryState
> {
  public state: ComponentErrorBoundaryState = {
    hasError: false,
    error: null,
    isFixing: false,
  };

  public static getDerivedStateFromError(error: Error): Partial<ComponentErrorBoundaryState> {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("🛡️ [Sentinelle ComponentErrorBoundary] Exception isolée :", error, errorInfo);
    this.logIsolatedError(error, errorInfo);
  }

  private async logIsolatedError(error: Error, errorInfo: ErrorInfo) {
    try {
      if (typeof window === 'undefined') return;

      const comp = this.props.componentName || this.props.fallbackTitle || "Sous-Module";

      // 1. Toujours persister dans l'historique d'incidents local
      try {
        const incidents = JSON.parse(localStorage.getItem('novakorax_system_incidents') || '[]');
        incidents.push({
          timestamp: new Date().toISOString(),
          component: comp,
          message: error.message,
          componentStack: errorInfo.componentStack
        });
        localStorage.setItem('novakorax_system_incidents', JSON.stringify(incidents.slice(-30)));
      } catch {}

      // 2. Événement local pour réactivité immédiate de l'interface admin
      window.dispatchEvent(new CustomEvent('novakorax_panne_detected', {
        detail: {
          componentName: comp,
          errorMessage: error.message,
          timestamp: new Date().toISOString()
        }
      }));

      // 3. Appel de l'API Sentinelle & Notification Panel Admin
      fetch('/api/sentinel/report-and-heal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          componentName: comp,
          routePath: window.location.pathname,
          errorMessage: error.message,
          stackTrace: error.stack || errorInfo.componentStack,
          severity: 'HIGH'
        })
      }).catch(() => {});

      // 4. Secours Supabase direct
      if (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        try {
          await supabase.from("audit_logs").insert({
            admin: "SENTINELLE ISOLATION BOUNDARY",
            action: `Module exception isolée : ${error.message}`,
            category: "Sécurité",
            status: "Contenu",
            details: {
              component: comp,
              componentStack: errorInfo.componentStack,
              errorMessage: error.message,
              timestamp: new Date().toISOString(),
            },
          });
        } catch (_) {}
      }
    } catch {
      // Ignorer silencieusement pour ne jamais perturber l'UI
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, isFixing: false });
  };

  private handleBugHunterFix = async () => {
    this.setState({ isFixing: true });
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.clear();
      }
      await new Promise(r => setTimeout(r, 400));
      this.setState({ hasError: false, error: null, isFixing: false });
    } catch {
      this.setState({ hasError: false, error: null, isFixing: false });
    }
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="p-6 rounded-3xl border border-rose-500/30 bg-rose-950/20 text-left space-y-4 shadow-xl backdrop-blur-md animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/30 shrink-0">
              <ShieldAlert size={20} className="animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase text-white tracking-wider flex items-center gap-2">
                {this.props.fallbackTitle || "Module momentanément indisponible"}
                <span className="px-2 py-0.5 rounded-full text-[9px] bg-rose-500/20 text-rose-300 border border-rose-500/30 font-mono">
                  Isolé
                </span>
              </h4>
              <p className="text-[11px] text-slate-400">
                {this.props.fallbackMessage ||
                  "Une exception d'interface a été isolée et signalée au support Novakorax."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/5">
            <button
              onClick={this.handleBugHunterFix}
              disabled={this.state.isFixing}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-cyan-500 text-slate-950 text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shadow-[0_0_12px_rgba(0,229,255,0.3)]"
            >
              <Sparkles size={12} className={this.state.isFixing ? 'animate-spin' : ''} />
              {this.state.isFixing ? 'Réparation...' : '🤖 Réparer avec BugHunter'}
            </button>

            <button
              onClick={this.handleReset}
              className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border border-rose-500/30"
            >
              <RotateCcw size={12} /> Réessayer
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
