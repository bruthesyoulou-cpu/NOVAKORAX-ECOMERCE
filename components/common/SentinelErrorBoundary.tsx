'use client';

import React, { Component, ReactNode, ErrorInfo } from 'react';
import { Sparkles, RefreshCw, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { playAppSound, triggerHaptic, getHardwareCapabilities } from '@/lib/hardware/deviceBridge';

interface SentinelErrorBoundaryProps {
  children: ReactNode;
  componentName?: string;
  fallbackTitle?: string;
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  onReset?: () => void;
}

interface SentinelErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  isHealing: boolean;
  isAutoHealed: boolean;
  showTechnicalDetails: boolean;
}

export class SentinelErrorBoundary extends Component<SentinelErrorBoundaryProps, SentinelErrorBoundaryState> {
  constructor(props: SentinelErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      isHealing: false,
      isAutoHealed: false,
      showTechnicalDetails: false,
    };
  }

  static getDerivedStateFromError(error: Error): SentinelErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Une exception locale est survenue.',
      isHealing: false,
      isAutoHealed: false,
      showTechnicalDetails: false,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // 1. Retour matériel discret (son feutré & micro-vibration d'avertissement)
    triggerHaptic('warning');
    playAppSound('alert', 0.15);

    // 2. Rapport silencieux en arrière-plan vers l'API Sentinelle & Auto-Healing
    this.reportIncidentToSentinel(error, errorInfo);
  }

  private async reportIncidentToSentinel(error: Error, errorInfo: ErrorInfo): Promise<void> {
    try {
      const hardware = await getHardwareCapabilities();
      const payload = {
        componentName: this.props.componentName || 'Composant Inconnu',
        routePath: typeof window !== 'undefined' ? window.location.pathname : '/',
        errorMessage: error.message,
        stackTrace: errorInfo.componentStack || error.stack,
        severity: this.props.severity || 'MEDIUM',
        deviceInfo: {
          nfcSupported: hardware.nfcSupported,
          bluetoothSupported: hardware.bluetoothSupported,
          batteryLevel: hardware.batteryLevel,
          networkType: hardware.networkType,
          isOnline: hardware.isOnline,
          deviceId: hardware.deviceId,
          userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
        },
      };

      const res = await fetch('/api/sentinel/report-and-heal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.isAutoHealed) {
          this.setState({ isAutoHealed: true });
        }
      }
    } catch (_) {
      // Échec silencieux pour ne jamais impacter le client
    }
  }

  private handleRetry = (): void => {
    triggerHaptic('light');
    playAppSound('click', 0.2);
    this.setState({ isHealing: true });

    setTimeout(() => {
      if (this.props.onReset) {
        this.props.onReset();
      }
      this.setState({
        hasError: false,
        errorMessage: '',
        isHealing: false,
        isAutoHealed: false,
        showTechnicalDetails: false,
      });
    }, 300);
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full my-4 p-5 sm:p-6 rounded-3xl bg-[#070C18]/95 border border-[#FF7A00]/40 backdrop-blur-2xl text-white shadow-[0_10px_35px_rgba(0,0,0,0.5)] animate-fadeIn relative overflow-hidden">
          {/* Liseré d'ambiance haut standing */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#00E5FF] via-[#FF7A00] to-emerald-400 opacity-80" />

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#FF7A00]/20 to-[#00E5FF]/20 border border-[#FF7A00]/40 flex items-center justify-center text-[#FF7A00] shrink-0 mt-0.5 sm:mt-0">
                <Sparkles size={20} className="animate-pulse" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider">
                    {this.props.fallbackTitle || 'Optimisation en cours'}
                  </h4>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/25">
                    🛡️ Sentinelle Active
                  </span>
                  {this.state.isAutoHealed && (
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 size={10} /> Auto-Réparé
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
                  Nous optimisons actuellement cette fonctionnalité pour vous. Le reste de l'application reste pleinement fonctionnel.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end shrink-0">
              <button
                onClick={this.handleRetry}
                disabled={this.state.isHealing}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF]/20 to-[#FF7A00]/20 hover:from-[#00E5FF]/30 hover:to-[#FF7A00]/30 border border-[#00E5FF]/40 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 shadow-sm"
              >
                <RefreshCw size={13} className={this.state.isHealing ? 'animate-spin' : ''} />
                <span>{this.state.isHealing ? 'Actualisation...' : 'Réessayer'}</span>
              </button>
            </div>
          </div>

          {/* Diagnostics techniques optionnels masqués par défaut */}
          <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span>Module : {this.props.componentName || 'Core'}</span>
            <button
              onClick={() => this.setState({ showTechnicalDetails: !this.state.showTechnicalDetails })}
              className="text-slate-400 hover:text-[#00E5FF] transition-colors underline cursor-pointer"
            >
              {this.state.showTechnicalDetails ? 'Masquer détails' : 'Détails techniques'}
            </button>
          </div>

          {this.state.showTechnicalDetails && (
            <div className="mt-2 p-3 rounded-xl bg-black/60 border border-white/10 text-[10px] font-mono text-slate-400 overflow-x-auto space-y-1">
              <p className="text-rose-400 font-bold">Erreur : {this.state.errorMessage}</p>
              <p className="text-slate-400">Statut IA Master : Enregistré avec stratégie d'isolation locale sans arrêt de service.</p>
            </div>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

export default SentinelErrorBoundary;
