import { NextRequest, NextResponse } from 'next/server';
export { applyRateLimit } from '@/middleware/rateLimiter';

interface RateLimitRecord {
  timestamps: number[];
}

// Limiteur de requetes en memoire simple et robuste
class MemoryRateLimiter {
  private store: Map<string, RateLimitRecord>;
  private limit: number;
  private windowMs: number;

  constructor(limit: number, windowMs: number) {
    this.store = new Map();
    this.limit = limit;
    this.windowMs = windowMs;
  }

  /**
   * Tente de consommer une requete pour une cle donnee (IP ou numero).
   * Retourne true si autorise, false si limite depassee.
   */
  isRateLimited(key: string): { limited: boolean; remaining: number; resetTime: number } {
    const now = Date.now();
    const record = this.store.get(key) || { timestamps: [] };

    // Nettoyer les timestamps en dehors de la fenetre de temps
    const validTimestamps = record.timestamps.filter(
      (timestamp) => now - timestamp < this.windowMs
    );

    if (validTimestamps.length >= this.limit) {
      const oldestActiveTimestamp = validTimestamps[0];
      const resetTime = oldestActiveTimestamp + this.windowMs;
      
      return {
        limited: true,
        remaining: 0,
        resetTime,
      };
    }

    // Ajouter la requete courante
    validTimestamps.push(now);
    this.store.set(key, { timestamps: validTimestamps });

    return {
      limited: false,
      remaining: this.limit - validTimestamps.length,
      resetTime: now + this.windowMs,
    };
  }
}

// Limiteur specifique pour les envois d'OTP SMS : 3 requetes par heure
export const phoneOtpRateLimiter = new MemoryRateLimiter(3, 60 * 60 * 1000);
