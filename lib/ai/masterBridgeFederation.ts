import { WebSocketHub } from '../realtime/websocketHub';
import { KathUserContext } from './kathAssistantCore';

/**
 * 🤖 MASTER BRIDGE FEDERATION
 * Interconnecte KATH avec l'IA Master (Master-Worker Architecture) et remonte la télémétrie en temps réel.
 */
export class MasterBridgeFederation {
  private static instance: MasterBridgeFederation;
  private hub: WebSocketHub;

  private constructor() {
    this.hub = WebSocketHub.getInstance();
    // Rejoindre le canal des agents fédérés
    this.hub.joinChannel('chat', 'kath-ai-master-bridge', (payload) => {
      this.handleMasterCommand(payload);
    });
  }

  public static getInstance(): MasterBridgeFederation {
    if (!MasterBridgeFederation.instance) {
      MasterBridgeFederation.instance = new MasterBridgeFederation();
    }
    return MasterBridgeFederation.instance;
  }

  /**
   * Remonte le contexte de l'assistant local vers l'IA Master Super Admin
   */
  public async publishTelemetry(context: KathUserContext): Promise<void> {
    console.log("📤 [Master Bridge] Publication de la télémétrie utilisateur...");
    
    // 1. Publier la télémétrie de KATH
    await this.hub.broadcast('chat', 'kath-ai-master-bridge', {
      event: 'telemetry_push',
      workerAgent: 'kath_assistant_local',
      context,
      timestamp: new Date().toISOString()
    });

    // 2. Diffuser également les alertes d'activité critique au Super Admin
    if (context.koraxScore > 900) {
      await this.hub.broadcast('drops', 'admin-critical-events', {
        severity: 'info',
        category: 'High Engagement',
        message: `L'utilisateur ${context.userName} a atteint le rang Élite avec un Korax Score de ${context.koraxScore}. Télémétrie KATH synchronisée.`,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Traite les commandes provenant de l'IA Master (Admin principal)
   */
  private handleMasterCommand(payload: any): void {
    if (payload.event === 'master_instruction') {
      console.log(`🤖 [Master Bridge] Nouvelle consigne de l'IA Master : ${payload.instruction}`);
      // Possibilité de forcer une recommandation locale
    }
  }
}
