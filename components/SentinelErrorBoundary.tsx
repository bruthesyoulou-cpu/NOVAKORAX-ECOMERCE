'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ShieldAlert, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export default class SentinelErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("🛡️ [Sentinelle Frontend] Incident isolé capturé :", error, errorInfo);
    
    // Journalisation d'incident secours pour le Super Hub Admin
    if (typeof window !== 'undefined') {
      try {
        const incidents = JSON.parse(localStorage.getItem('novakorax_system_incidents') || '[]');
        incidents.push({
          timestamp: new Date().toISOString(),
          message: error.message,
          stack: error.stack,
          componentStack: errorInfo.componentStack
        });
        localStorage.setItem('novakorax_system_incidents', JSON.stringify(incidents.slice(-20)));
      } catch (_) {}
    }
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 rounded-3xl border border-amber-500/30 bg-amber-500/5 backdrop-blur-md text-amber-300 space-y-3 font-mono text-xs my-4">
          <div className="flex items-center gap-2 font-bold text-amber-400 uppercase">
            <ShieldAlert size={18} />
            <span>Sentinelle Novakorax • Incident Visuel Isolé</span>
          </div>
          <p className="text-slate-300 leading-relaxed">
            {this.props.fallbackTitle || "Une interruption visuelle mineure a été isolée sur ce composant pour empêcher tout plantage global de l'application."}
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[11px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw size={12} /> Réinitialiser le composant
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
