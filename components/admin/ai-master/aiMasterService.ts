export type SubAIConfig = {
  id: string;
  defaultName: string;
  customName: string;
  cardTarget: 'Market' | 'Fil Social' | 'Hub Vendeur' | 'Fondation';
  isActive: boolean;
  privileges: string[];
  stats: {
    actionsCount: number;
    sensitiveActions: number;
  };
};

export type AuditLog = {
  id: string;
  timestamp: string;
  aiName: string;
  action: string;
  status: 'Validée' | 'Bloquée' | 'Simulée';
  severity: 'normal' | 'sensitive' | 'critical';
};

// Configuration initiale par défaut des sous-IA
const DEFAULT_SUB_AIS: SubAIConfig[] = [
  {
    id: 'ai-market',
    defaultName: 'IA Market',
    customName: 'NovaTrade',
    cardTarget: 'Market',
    isActive: true,
    privileges: ['Gestion des promos', 'Filtrage des avis', 'Recherche intelligente', 'Gestion des favoris'],
    stats: { actionsCount: 142, sensitiveActions: 3 }
  },
  {
    id: 'ai-social',
    defaultName: 'IA Fil Social',
    customName: 'NovaMedia',
    cardTarget: 'Fil Social',
    isActive: true,
    privileges: ['Modération des vidéos', 'Suggestions de posts', 'Validation des publications'],
    stats: { actionsCount: 89, sensitiveActions: 1 }
  },
  {
    id: 'ai-vendor',
    defaultName: 'IA Vendeur',
    customName: 'NovaStock Pro',
    cardTarget: 'Hub Vendeur',
    isActive: true,
    privileges: ['Synchronisation catalogues', 'Alertes stocks', 'Validation commandes'],
    stats: { actionsCount: 210, sensitiveActions: 5 }
  },
  {
    id: 'ai-foundation',
    defaultName: 'IA Fondation',
    customName: 'FHT Outreach',
    cardTarget: 'Fondation',
    isActive: true,
    privileges: ['Campagnes humanitaires', 'Rapports automatisés', 'Publications solidaires'],
    stats: { actionsCount: 34, sensitiveActions: 0 }
  },
  {
    id: 'ai-bughunter',
    defaultName: 'IA Debugging & QA',
    customName: 'BugHunter',
    cardTarget: 'Hub Vendeur',
    isActive: true,
    privileges: ['Analyse de logs & stacktraces', 'Diagnostic de cause racine', 'Correction chirurgicale de bugs', 'Tests de non-régression'],
    stats: { actionsCount: 42, sensitiveActions: 0 }
  }
];

export const getStoredSubAIs = (): SubAIConfig[] => {
  if (typeof window === 'undefined') return DEFAULT_SUB_AIS;
  const saved = localStorage.getItem('novakorax_master_sub_ais');
  if (saved) {
    try { return JSON.parse(saved); } catch (e) { return DEFAULT_SUB_AIS; }
  }
  return DEFAULT_SUB_AIS;
};

export const saveSubAIs = (ais: SubAIConfig[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('novakorax_master_sub_ais', JSON.stringify(ais));
  window.dispatchEvent(new Event('novakorax_master_ai_updated'));
};

export const getAuditLogs = (): AuditLog[] => {
  if (typeof window === 'undefined') return [];
  const saved = localStorage.getItem('novakorax_master_audit_logs');
  if (saved) {
    try { return JSON.parse(saved); } catch (e) { return []; }
  }
  // Logs simulés initiaux
  const initialLogs: AuditLog[] = [
    { id: 'LOG-01', timestamp: new Date(Date.now() - 3600000).toLocaleString(), aiName: 'NovaTrade', action: 'Génération de promo flash -20%', status: 'Validée', severity: 'normal' },
    { id: 'LOG-02', timestamp: new Date(Date.now() - 7200000).toLocaleString(), aiName: 'NovaStock Pro', action: 'Validation commande > 500k FCFA', status: 'Validée', severity: 'sensitive' },
    { id: 'LOG-03', timestamp: new Date(Date.now() - 14400000).toLocaleString(), aiName: 'NovaMedia', action: 'Modération d’un commentaire signalé', status: 'Bloquée', severity: 'critical' }
  ];
  localStorage.setItem('novakorax_master_audit_logs', JSON.stringify(initialLogs));
  return initialLogs;
};