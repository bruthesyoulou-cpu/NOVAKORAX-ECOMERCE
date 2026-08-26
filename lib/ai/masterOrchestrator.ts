/**
 * 🧠 IA MASTER ORCHESTRATOR — NOVAKORAX
 * Architecture Master-Worker fédérée connectant l'IA Master Admin aux agents spécialisés clients.
 */

export interface AgentMessage {
  id: string;
  sender: 'master' | 'kath' | 'vision' | 'tuteur';
  recipient: 'master' | 'kath' | 'vision' | 'tuteur' | 'all';
  type: 'query' | 'response' | 'state_update' | 'task_assignment';
  payload: any;
  timestamp: number;
}

export interface AgentStatus {
  id: 'kath' | 'vision' | 'tuteur';
  name: string;
  status: 'idle' | 'busy' | 'offline';
  lastSeen: number;
  capabilities: string[];
}

export class MasterOrchestrator {
  private static instance: MasterOrchestrator;
  private messageHistory: AgentMessage[] = [];
  private agents: Map<string, AgentStatus> = new Map();
  private sharedContext: Record<string, any> = {};

  private constructor() {
    // Initialisation des agents spécialisés par défaut
    this.registerAgent({
      id: 'kath',
      name: 'IA Assistante Kath',
      status: 'idle',
      lastSeen: Date.now(),
      capabilities: ['recommandations_produits', 'support_client', 'calcul_degressif']
    });

    this.registerAgent({
      id: 'vision',
      name: 'IA Vision',
      status: 'idle',
      lastSeen: Date.now(),
      capabilities: ['scan_vetements', 'similarite_vectorielle', 'ar_fitting']
    });

    this.registerAgent({
      id: 'tuteur',
      name: 'IA Tuteur & Culture',
      status: 'idle',
      lastSeen: Date.now(),
      capabilities: ['traduction_africaine', 'prononciation_audio', 'quizz_culture']
    });
  }

  public static getInstance(): MasterOrchestrator {
    if (!MasterOrchestrator.instance) {
      MasterOrchestrator.instance = new MasterOrchestrator();
    }
    return MasterOrchestrator.instance;
  }

  /**
   * Enregistre ou met à jour le statut d'un agent spécialisé
   */
  public registerAgent(agent: AgentStatus): void {
    this.agents.set(agent.id, {
      ...agent,
      lastSeen: Date.now()
    });
  }

  /**
   * Récupère la liste de tous les agents connectés et leurs capacités
   */
  public getAgents(): AgentStatus[] {
    return Array.from(this.agents.values());
  }

  /**
   * Met à jour le contexte partagé global entre tous les agents
   */
  public updateSharedContext(key: string, value: any): void {
    this.sharedContext[key] = value;
    
    // Notifier tous les agents via un message d'état global
    this.broadcastMessage({
      id: `ctx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      sender: 'master',
      recipient: 'all',
      type: 'state_update',
      payload: { key, value },
      timestamp: Date.now()
    });
  }

  /**
   * Récupère le contexte global partagé
   */
  public getSharedContext(): Record<string, any> {
    return this.sharedContext;
  }

  /**
   * Envoie un message ciblé vers un agent ou diffuse globalement
   */
  public dispatchMessage(message: AgentMessage): AgentMessage {
    this.messageHistory.push(message);

    // Mettre à jour le "lastSeen" de l'émetteur
    if (message.sender !== 'master' && this.agents.has(message.sender)) {
      const agent = this.agents.get(message.sender)!;
      agent.lastSeen = Date.now();
      agent.status = 'busy';
      this.agents.set(message.sender, agent);
    }

    // Routage intelligent / Simulation de réponse d'agent
    if (message.recipient === 'all') {
      this.broadcastMessage(message);
    } else {
      this.routeMessage(message);
    }

    return message;
  }

  /**
   * Historique des messages échangés sur la fédération
   */
  public getMessageHistory(): AgentMessage[] {
    return this.messageHistory;
  }

  private broadcastMessage(message: AgentMessage): void {
    // Dans une architecture WebSocket réelle, nous diffuserions le payload
    console.log(`[IA FEDERATION BROADCAST] From ${message.sender}:`, message.payload);
  }

  private routeMessage(message: AgentMessage): void {
    console.log(`[IA FEDERATION ROUTE] From ${message.sender} to ${message.recipient}:`, message.payload);
    
    // Repasser le statut de l'agent destinataire à idle après traitement simulé
    setTimeout(() => {
      if (message.recipient !== 'master' && this.agents.has(message.recipient)) {
        const agent = this.agents.get(message.recipient)!;
        agent.status = 'idle';
        agent.lastSeen = Date.now();
        this.agents.set(message.recipient, agent);
      }
    }, 1000);
  }
}
