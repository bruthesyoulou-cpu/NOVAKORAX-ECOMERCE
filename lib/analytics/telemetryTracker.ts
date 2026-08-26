import { WebSocketHub } from '../realtime/websocketHub';

export interface TelemetryStats {
  sessionTimeSeconds: number;
  interactionsCount: number;
  marketVisits: number;
  fhtContributionsCount: number;
}

/**
 * 📊 TRACEUR ET CENTRALISATEUR DE TÉLÉMÉTRIE D'ACTIVITÉ
 */
export class TelemetryTracker {
  private static instance: TelemetryTracker;
  private stats: TelemetryStats = {
    sessionTimeSeconds: 0,
    interactionsCount: 0,
    marketVisits: 0,
    fhtContributionsCount: 0
  };

  private constructor() {
    this.startSessionTimer();
  }

  public static getInstance(): TelemetryTracker {
    if (!TelemetryTracker.instance) {
      TelemetryTracker.instance = new TelemetryTracker();
    }
    return TelemetryTracker.instance;
  }

  private startSessionTimer() {
    if (typeof window === 'undefined') return;
    setInterval(() => {
      this.stats.sessionTimeSeconds += 10;
      // Notifier le Super Admin en cas de pic d'affluence ou durée de session excessive (> 3h/10800s)
      if (this.stats.sessionTimeSeconds === 10800) {
        this.reportActivitySpike("Session utilisateur prolongée > 3 heures active.");
      }
    }, 10000);
  }

  /**
   * Incrémente les compteurs d'interaction
   */
  public logInteraction(type: 'market' | 'fht' | 'system') {
    this.stats.interactionsCount += 1;
    if (type === 'market') this.stats.marketVisits += 1;
    if (type === 'fht') this.stats.fhtContributionsCount += 1;

    // Si un grand nombre d'interactions a lieu en peu de temps, on simule un pic
    if (this.stats.interactionsCount >= 50) {
      this.reportActivitySpike(`Pic d'affluence locale détecté : ${this.stats.interactionsCount} interactions.`);
    }
  }

  public getStats(): TelemetryStats {
    return this.stats;
  }

  /**
   * Alerte le Super Admin d'une affluence ou d'un volume de commandes inhabituel
   */
  private async reportActivitySpike(message: string): Promise<void> {
    await WebSocketHub.getInstance().broadcast('drops', 'admin-critical-events', {
      severity: 'warning',
      category: 'Activity Spike',
      message,
      timestamp: new Date().toISOString()
    });
  }
}
