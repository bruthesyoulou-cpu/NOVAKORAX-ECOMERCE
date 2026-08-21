export type CircuitState = "CLOSED" | "OPEN" | "HALF-OPEN";

export class CircuitBreaker<T> {
  private state: CircuitState = "CLOSED";
  private failureCount = 0;
  private failureThreshold: number;
  private cooldownMs: number;
  private lastStateChange: number = Date.now();

  constructor(failureThreshold = 3, cooldownMs = 15000) {
    this.failureThreshold = failureThreshold;
    this.cooldownMs = cooldownMs;
  }

  /**
   * Exécute une opération avec fallback en cas de rupture de circuit.
   */
  async execute(action: () => Promise<T>, fallback: () => Promise<T>): Promise<T> {
    this.evaluateState();

    if (this.state === "OPEN") {
      console.warn("🚨 [Circuit Breaker] Le circuit est OUVERT. Redirection vers le service de secours (Fallback).");
      return fallback();
    }

    try {
      const result = await action();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      console.error(`⚠️ [Circuit Breaker] Échec de l'action (${this.failureCount}/${this.failureThreshold}). Statut actuel : ${this.state}`, error);
      return fallback();
    }
  }

  private onSuccess() {
    this.failureCount = 0;
    this.state = "CLOSED";
  }

  private onFailure() {
    this.failureCount++;
    this.lastStateChange = Date.now();
    if (this.failureCount >= this.failureThreshold) {
      this.state = "OPEN";
      console.error(`🚨 [Circuit Breaker] Seuil de pannes dépassé. Le circuit bascule en mode OUVERT.`);
    }
  }

  private evaluateState() {
    if (this.state === "OPEN" && Date.now() - this.lastStateChange > this.cooldownMs) {
      this.state = "HALF-OPEN";
      this.failureCount = 0;
      console.log("⚡ [Circuit Breaker] Cooldown expiré. Circuit en mode DEMI-OUVERT pour test.");
    }
  }
}

// 1. Instance globale pour la passerelle de paiement (Bascule Stripe -> Mobile Money)
export const paymentCircuitBreaker = new CircuitBreaker<{ provider: string; success: boolean }>(3, 10000);

// 2. Instance globale pour les stocks (Bascule Realtime -> DB Direct Pessimiste)
export const stockCircuitBreaker = new CircuitBreaker<number>(2, 8000);
