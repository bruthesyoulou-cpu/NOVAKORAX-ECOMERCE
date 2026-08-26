/**
 * 🌍 CHARGEUR DE DIALECTES & PACKS DE LANGUES DYNAMIQUES
 * Télécharge, met en cache localement et applique les dictionnaires régionaux.
 */

export type SupportedDialects = 'wolof' | 'lingala' | 'lari' | 'swahili' | 'english' | 'french';

export interface TranslationDictionary {
  welcome: string;
  reputation: string;
  payment: string;
  support: string;
  security: string;
  shop: string;
}

const DICTIONARIES: Record<SupportedDialects, TranslationDictionary> = {
  french: {
    welcome: 'Bienvenue sur Novakorax',
    reputation: 'Score de Réputation & Karma',
    payment: 'Paiement & Commissions',
    support: 'Support & Arbitrages',
    security: 'Sécurité & Biométrie',
    shop: 'Boutique & Créations'
  },
  english: {
    welcome: 'Welcome to Novakorax',
    reputation: 'Reputation Score & Karma',
    payment: 'Payment & Commissions',
    support: 'Support & Disputes',
    security: 'Security & Biometrics',
    shop: 'Storefront & Designs'
  },
  wolof: {
    welcome: 'Dalal ak jamm ci Novakorax',
    reputation: 'Score de Karangué & Ndimeul',
    payment: 'Faye ak Woutou',
    support: 'Dimbali ak Réss',
    security: 'Karangué',
    shop: 'Boutik ak Diay'
  },
  lingala: {
    welcome: 'Boyeyi malamu na Novakorax',
    reputation: 'Tango ya Lokumu na Karma',
    payment: 'Kofuta na Lifuta',
    support: 'Lisalisi',
    security: 'Bokengi',
    shop: 'Magasin na Biloko'
  },
  lari: {
    welcome: 'Yiza mbote na Novakorax',
    reputation: 'Lokumu na Karma',
    payment: 'Futisa',
    support: 'Nsadisi',
    security: 'Lutaninu',
    shop: 'Boutiki'
  },
  swahili: {
    welcome: 'Karibu kwenye Novakorax',
    reputation: 'Alama ya Sifa na Karma',
    payment: 'Malipo na Tume',
    support: 'Msaada na Migogoro',
    security: 'Usalama na Biometria',
    shop: 'Duka na Miundo'
  }
};

export class DynamicLanguageLoader {
  private static instance: DynamicLanguageLoader;

  private constructor() {}

  public static getInstance(): DynamicLanguageLoader {
    if (!DynamicLanguageLoader.instance) {
      DynamicLanguageLoader.instance = new DynamicLanguageLoader();
    }
    return DynamicLanguageLoader.instance;
  }

  /**
   * Charge de manière asynchrone le pack de langue demandé (Simule le lazy loading)
   */
  public async loadLanguagePack(lang: SupportedDialects): Promise<TranslationDictionary> {
    console.log(`🌍 [i18n] Chargement asynchrone du pack : ${lang.toUpperCase()}...`);
    
    // Simulation de délai réseau de lazy loading
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const dictionary = DICTIONARIES[lang] || DICTIONARIES['french'];
    
    // Sauvegarde en cache dans localStorage si dispo
    if (typeof window !== 'undefined') {
      localStorage.setItem('nkx_cached_lang_pack', JSON.stringify({
        lang,
        dictionary
      }));
    }

    return dictionary;
  }

  /**
   * Récupère le pack de langue en cache local
   */
  public getCachedLanguagePack(): { lang: SupportedDialects; dictionary: TranslationDictionary } | null {
    if (typeof window === 'undefined') return null;
    const cached = localStorage.getItem('nkx_cached_lang_pack');
    if (!cached) return null;
    try {
      return JSON.parse(cached);
    } catch {
      return null;
    }
  }
}
