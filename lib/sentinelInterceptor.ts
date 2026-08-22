'use client';

import { supabase } from '@/utils/supabaseClient';

export interface SentinelAnomaly {
  id: string;
  source: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  stack?: string;
  resolved: boolean;
}

class SentinelInterceptorEngine {
  private static instance: SentinelInterceptorEngine;
  private anomalies: SentinelAnomaly[] = [];
  private listeners: ((anomalies: SentinelAnomaly[]) => void)[] = [];
  private isInitialized = false;

  private constructor() {}

  public static getInstance(): SentinelInterceptorEngine {
    if (!SentinelInterceptorEngine.instance) {
      SentinelInterceptorEngine.instance = new SentinelInterceptorEngine();
    }
    return SentinelInterceptorEngine.instance;
  }

  public init() {
    if (this.isInitialized || typeof window === 'undefined') return;
    this.isInitialized = true;

    // Capture des erreurs globales JavaScript (Window Error)
    window.addEventListener('error', (event) => {
      this.recordAnomaly({
        source: event.filename || 'Window/Runtime',
        message: event.message || 'Erreur d’exécution inattendue',
        severity: 'high',
        stack: event.error?.stack,
      });
    });

    // Capture des rejets de promesses non gérés
    window.addEventListener('unhandledrejection', (event) => {
      const reason = event.reason;
      this.recordAnomaly({
        source: 'Async/Promise',
        message: typeof reason === 'string' ? reason : reason?.message || 'Promesse asynchrone non résolue',
        severity: 'medium',
        stack: reason?.stack,
      });
    });
  }

  public async recordAnomaly(params: {
    source: string;
    message: string;
    severity?: 'low' | 'medium' | 'high' | 'critical';
    stack?: string;
  }) {
    const anomaly: SentinelAnomaly = {
      id: `sentinel-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      source: params.source,
      message: params.message,
      severity: params.severity || 'medium',
      timestamp: new Date().toISOString(),
      stack: params.stack,
      resolved: false,
    };

    // Buffer local
    this.anomalies.unshift(anomaly);
    if (this.anomalies.length > 50) this.anomalies.pop();
    this.notifyListeners();

    // Enregistrement silencieux dans Supabase audit_logs
    try {
      await supabase.from('audit_logs').insert([
        {
          action_type: `SENTINEL_ANOMALY_${anomaly.severity.toUpperCase()}`,
          entity_type: 'SYSTEM_SENTINEL',
          entity_id: anomaly.id,
          details: {
            source: anomaly.source,
            message: anomaly.message,
            stack: anomaly.stack?.slice(0, 1000),
            timestamp: anomaly.timestamp,
          },
        },
      ]);
    } catch {
      // Échec silencieux pour ne jamais impacter l'expérience utilisateur
    }
  }

  public getAnomalies(): SentinelAnomaly[] {
    return this.anomalies;
  }

  public getSystemHealth(): {
    status: 'optimal' | 'warning' | 'critical';
    conformanceRate: number;
    activeAnomaliesCount: number;
  } {
    const unresolved = this.anomalies.filter((a) => !a.resolved);
    const criticals = unresolved.filter((a) => a.severity === 'critical' || a.severity === 'high');

    if (criticals.length > 0) {
      return {
        status: 'critical',
        conformanceRate: Math.max(70, 100 - criticals.length * 10),
        activeAnomaliesCount: unresolved.length,
      };
    }

    if (unresolved.length > 0) {
      return {
        status: 'warning',
        conformanceRate: Math.max(90, 100 - unresolved.length * 2),
        activeAnomaliesCount: unresolved.length,
      };
    }

    return {
      status: 'optimal',
      conformanceRate: 100,
      activeAnomaliesCount: 0,
    };
  }

  public resolveAnomaly(id: string) {
    this.anomalies = this.anomalies.map((a) => (a.id === id ? { ...a, resolved: true } : a));
    this.notifyListeners();
  }

  public subscribe(listener: (anomalies: SentinelAnomaly[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((l) => l([...this.anomalies]));
  }
}

export const SentinelInterceptor = SentinelInterceptorEngine.getInstance();
