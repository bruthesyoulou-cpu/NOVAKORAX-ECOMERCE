/**
 * Types TypeScript Stricts pour le Système d'Aide Contextuelle et de Charte Légale
 * Novakorax & FHT Tripartite Standard
 */

export type AppSpaceId = 'market' | 'vendor' | 'courier' | 'profile' | 'fht' | 'admin';

export type UserRole = 'customer' | 'vendor' | 'courier' | 'fht_donor' | 'admin';

export interface HelpStep {
  stepNumber: number;
  title: string;
  description: string;
  badge?: string;
  tip?: string;
}

export interface BestPracticeItem {
  id: string;
  title: string;
  description: string;
  impact: 'Recommandé' | 'Important' | 'Essentiel';
}

export interface ConductRuleItem {
  id: string;
  category: 'Respect & Courtoisie' | 'Authenticité & Qualité' | 'Sécurité & Ponctualité' | 'Litiges & Signalements';
  rule: string;
  enforcement: string;
  sanctionLevel: 'Avertissement' | 'Suspension Temporaire' | 'Bannissement Définitif & Révocation';
}

export interface SpaceHelpContent {
  spaceId: AppSpaceId;
  title: string;
  subtitle: string;
  roleBadge: string;
  iconName: string;
  steps: HelpStep[];
  bestPractices: BestPracticeItem[];
  conductRules: ConductRuleItem[];
  quickFaq: {
    question: string;
    answer: string;
  }[];
}

export interface TermsSection {
  id: string;
  role: UserRole;
  roleLabel: string;
  roleIcon: string;
  title: string;
  lastUpdated: string;
  summary: string;
  articles: {
    articleNumber: string;
    title: string;
    content: string[];
    importantNotice?: string;
  }[];
}
