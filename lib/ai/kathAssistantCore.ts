/**
 * 🤖 CERVEAU ADJOINT KATH ASSISTANT CORE - NOVAKORAX
 * Compile et structure le contexte hybride de l'utilisateur pour l'IA KATH.
 */

export interface KathUserContext {
  userName: string;
  userType: 'client' | 'vendeur';
  koraxScore: number;
  karmaPoints: number;
  modulesCompletion: {
    identity: boolean;
    contacts: boolean;
    payments: boolean;
    delivery: boolean;
    security: boolean;
  };
  activeShopId?: string;
  hasNfcPassport: boolean;
}

export class KathAssistantCore {
  private static instance: KathAssistantCore;

  private constructor() {}

  public static getInstance(): KathAssistantCore {
    if (!KathAssistantCore.instance) {
      KathAssistantCore.instance = new KathAssistantCore();
    }
    return KathAssistantCore.instance;
  }

  /**
   * Extrait le contexte utilisateur consolidé
   */
  public compileContext(rawProfile: any): KathUserContext {
    return {
      userName: `${rawProfile.first_name || 'Malonga'} ${rawProfile.last_name || 'Youlou'}`,
      userType: rawProfile.profile_type || 'client',
      koraxScore: rawProfile.korax_score || 785,
      karmaPoints: rawProfile.karma_points || 4850,
      modulesCompletion: {
        identity: !!rawProfile.avatar_url,
        contacts: !!rawProfile.phone,
        payments: !!rawProfile.has_card_registered,
        delivery: !!rawProfile.delivery_address,
        security: !!rawProfile.has_biometrics_active
      },
      hasNfcPassport: !!rawProfile.nfc_passport_uid
    };
  }

  /**
   * Analyse le contexte et formule des recommandations personnalisées
   */
  public generateInsights(context: KathUserContext): string[] {
    const insights: string[] = [];

    if (context.koraxScore < 800) {
      insights.push("💡 Améliorez votre Korax Score en complétant votre profil et en parrainant un nouvel acheteur.");
    }
    if (!context.modulesCompletion.security) {
      insights.push("🔒 Sécurité : Activez l'Authentification Biométrique pour sécuriser vos transferts d'XP et de fonds.");
    }
    if (context.userType === 'vendeur' && !context.hasNfcPassport) {
      insights.push("🏷️ NFC : Associez un passeport numérique NFC à vos créations streetwear pour toucher 3% de royalties.");
    }
    if (context.karmaPoints > 2000) {
      insights.push("🎁 Karma : Vous avez accumulé assez d'XP pour voter sur le prochain prototype du Launchpad 3D.");
    }

    return insights;
  }
}
