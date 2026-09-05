"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { ShieldAlert, RotateCcw, AlertTriangle } from "lucide-react";
import { supabase } from "@/utils/supabaseClient";

interface ComponentErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
  fallback?: ReactNode;
}

interface ComponentErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export default class ComponentErrorBoundary extends Component<
  ComponentErrorBoundaryProps,
  ComponentErrorBoundaryState
> {
  public state: ComponentErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): ComponentErrorBoundaryState {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("🛡️ [Sentinelle ComponentErrorBoundary] Exception isolée :", error, errorInfo);
    this.logIsolatedError(error, errorInfo);
  }

  private async logIsolatedError(error: Error, errorInfo: ErrorInfo) {
    try {
      if (typeof window === 'undefined') return;

      // Toujours persister dans l'historique d'incidents local
      try {
        const incidents = JSON.parse(localStorage.getItem('novakorax_system_incidents') || '[]');
        incidents.push({
          timestamp: new Date().toISOString(),
          message: error.message,
          componentStack: errorInfo.componentStack
        });
        localStorage.setItem('novakorax_system_incidents', JSON.stringify(incidents.slice(-30)));
      } catch {}

      if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return;

      await supabase.from("audit_logs").insert({
        admin: "SENTINELLE ISOLATION BOUNDARY",
        action: `Module exception isolée : ${error.message}`,
        category: "Sécurité",
        status: "Contenu",
        details: {
          componentStack: errorInfo.componentStack,
          errorName: error.name,
          errorMessage: error.message,
          timestamp: new Date().toISOString(),
        },
      });
    } catch {
      // Ignorer silencieusement pour ne jamais perturber l'UI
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
        <div className="p-6 rounded-3xl border border-rose-500/30 bg-rose-950/20 text-left space-y-4 shadow-xl backdrop-blur-md animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/30">
              <ShieldAlert size={20} className="animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase text-white tracking-wider">
                {this.props.fallbackTitle || "Module sous-jacent momentanément indisponible"}
              </h4>
              <p className="text-[11px] text-slate-400">
                {this.props.fallbackMessage ||
                  "Une exception locale a été isolée par la Sentinelle pour préserver le reste de l'application."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={this.handleReset}
              className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border border-rose-500/30"
            >
              <RotateCcw size={12} /> Réinitialiser le sous-module
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
