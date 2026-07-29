export type StoreTier = 'basic' | 'business' | 'premium';

export interface StoreTierConfig {
  name: string;
  badgeColor: string;
  catalogLimit: number | 'unlimited';
  formType: 'simple' | 'complete';
  features: {
    logoAndBio: boolean;
    minimalRanking: boolean;
    mediaFeedAI: boolean;
    realTimeStock: boolean;
    gpsCouriers: boolean;
    detailedStats: boolean;
    priorityAISupport: boolean;
    marketSpotlight: boolean;
    arVrOptions: boolean;
    support247: boolean;
    aiPromoCampaigns: boolean;
    premiumBadge: boolean;
    aiRevenueForecasting: boolean;
    foundationMicroDonation: boolean;
    advancedSEO: boolean;
  };
}

export const STORE_TIERS: Record<StoreTier, StoreTierConfig> = {
  basic: {
    name: 'Basic',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    catalogLimit: 5,
    formType: 'simple',
    features: {
      logoAndBio: true,
      minimalRanking: true,
      mediaFeedAI: false,
      realTimeStock: false,
      gpsCouriers: false,
      detailedStats: false,
      priorityAISupport: false,
      marketSpotlight: false,
      arVrOptions: false,
      support247: false,
      aiPromoCampaigns: false,
      premiumBadge: false,
      aiRevenueForecasting: false,
      foundationMicroDonation: false,
      advancedSEO: false,
    }
  },
  business: {
    name: 'Business',
    badgeColor: 'bg-[#00E5FF]/20 text-[#00E5FF] border-[#00E5FF]/30',
    catalogLimit: 'unlimited',
    formType: 'complete',
    features: {
      logoAndBio: true,
      minimalRanking: false,
      mediaFeedAI: true,
      realTimeStock: true,
      gpsCouriers: true,
      detailedStats: true,
      priorityAISupport: true,
      marketSpotlight: false,
      arVrOptions: false,
      support247: false,
      aiPromoCampaigns: false,
      premiumBadge: false,
      aiRevenueForecasting: false,
      foundationMicroDonation: false,
      advancedSEO: true,
    }
  },
  premium: {
    name: 'Premium',
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    catalogLimit: 'unlimited',
    formType: 'complete',
    features: {
      logoAndBio: true,
      minimalRanking: false,
      mediaFeedAI: true,
      realTimeStock: true,
      gpsCouriers: true,
      detailedStats: true,
      priorityAISupport: true,
      marketSpotlight: true,
      arVrOptions: true,
      support247: true,
      aiPromoCampaigns: true,
      premiumBadge: true,
      aiRevenueForecasting: true,
      foundationMicroDonation: true,
      advancedSEO: true,
    }
  }
};