export interface AirportPlan {
  name: string;
  price: string;
  priceNum: number;
  billingCycle: string;
  traffic: string;
  trafficGb: number;
  trafficCycle: string;
  deviceLimit: string;
  notes: string;
}

export interface AirportBrand {
  slug: string;
  brandName: string;
  brandCode: string;
  tagline: string;
  summary: string;
  officialWebsite: string;
  registrationUrl: string;
  promoCode?: string;
  recommendedPlan: string;
  displayNote: string;
  plans: AirportPlan[];
  priceRange: string;
  minMonthlyPrice: number;
  billingTypes: string[];
  trafficSummary: string;
  trafficCycle: string;
  lineTypes: string[];
  protocols: string[];
  clients: string[];
  ipType: string;
  features: string[];
  suitableFor: string[];
  pros: string[];
  limitations: string[];
  officialSource: string;
  verificationStatus: string;
  lastVerifiedDate: string;
  updatedAt: string;
  featured: boolean;
  ctaEnabled: boolean;
  sortOrder: number;
  reviewSlug: string;
}

const rawModules = import.meta.glob<{ default: AirportBrand }>('../data/airports/*.json', {
  eager: true,
});

export function getAllAirports(): AirportBrand[] {
  return Object.values(rawModules)
    .map((mod) => mod.default)
    .filter((item): item is AirportBrand => Boolean(item && item.slug && item.brandName))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getFeaturedAirports(): AirportBrand[] {
  return getAllAirports().filter((item) => item.featured);
}

export function getAirportBySlug(slug: string): AirportBrand | undefined {
  return getAllAirports().find((item) => item.slug === slug);
}

export function getAirportsByBillingType(billingType: string): AirportBrand[] {
  return getAllAirports().filter((item) => item.billingTypes.includes(billingType));
}

export function getAirportStats() {
  const all = getAllAirports();
  const totalPlans = all.reduce((sum, b) => sum + b.plans.length, 0);
  const monthlyCount = all.filter((b) => b.billingTypes.includes('月付')).length;
  const yearlyCount = all.filter((b) => b.billingTypes.includes('年付')).length;
  const minPrice = all.length > 0 ? Math.min(...all.map((b) => b.minMonthlyPrice)) : 0;
  return {
    brandCount: all.length,
    totalPlans,
    monthlyCount,
    yearlyCount,
    minPrice,
  };
}
