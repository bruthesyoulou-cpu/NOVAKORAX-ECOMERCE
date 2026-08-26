import { WebSocketHub } from '../realtime/websocketHub';

export interface ApiKey {
  id: string;
  name: string;
  key: string; // Masquée par exemple : nkx_live_...xxxx
  scopes: string[];
  created_at: string;
  last_used: string | null;
  status: 'active' | 'revoked';
}

/**
 * 🔑 SURVEILLANCE & GESTIONNAIRE DE CLÉS API SECURE
 */
export class ApiKeyManager {
  private static instance: ApiKeyManager;

  private constructor() {}

  public static getInstance(): ApiKeyManager {
    if (!ApiKeyManager.instance) {
      ApiKeyManager.instance = new ApiKeyManager();
    }
    return ApiKeyManager.instance;
  }

  /**
   * Génère une nouvelle clé API sécurisée avec scopes
   */
  public generateKey(name: string, scopes: string[]): ApiKey {
    const rawKey = `nkx_live_${Math.random().toString(36).substring(2, 18)}${Math.random().toString(36).substring(2, 18)}`;
    const maskedKey = `${rawKey.slice(0, 12)}••••••••••••${rawKey.slice(-4)}`;
    
    const newKey: ApiKey = {
      id: `key_${Math.random().toString(36).substring(2, 10)}`,
      name,
      key: maskedKey,
      scopes,
      created_at: new Date().toISOString(),
      last_used: null,
      status: 'active'
    };

    return newKey;
  }

  /**
   * Révoque une clé API et notifie immédiatement le Super Admin
   */
  public async revokeKey(keyId: string, name: string): Promise<boolean> {
    // Émettre une alerte de sécurité critique en direct vers le canal unifié admin:critical-events
    await WebSocketHub.getInstance().broadcast('drops', 'admin-critical-events', {
      severity: 'high',
      category: 'Security Alert',
      message: `Clé API "${name}" (#${keyId}) révoquée par l'utilisateur.`,
      timestamp: new Date().toISOString()
    });

    return true;
  }

  /**
   * Alerte le Super Admin lors d'une intrusion ou tentative suspecte
   */
  public async reportIntrusionAttempt(reason: string): Promise<void> {
    await WebSocketHub.getInstance().broadcast('drops', 'admin-critical-events', {
      severity: 'critical',
      category: 'Security Intrusion',
      message: `Tentative d'accès non autorisée détectée. Cause: ${reason}`,
      timestamp: new Date().toISOString()
    });
  }
}
