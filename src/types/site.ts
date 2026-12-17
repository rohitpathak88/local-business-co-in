export type SiteTheme = 'editorial' | 'slate' | 'storefront';

export interface BusinessHour {
  day: string;
  time: string;
}

export interface BusinessService {
  name: string;
  description: string;
  price?: string;
}

export interface BusinessReview {
  author: string;
  rating: number;
  text: string;
  date: string;
}

export interface GroundingSource {
  url: string;
  title?: string;
}

export interface BusinessSite {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: string;
  city: string;
  neighborhood: string;
  description: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  googleProfileUrl: string;
  rating: number;
  reviewCount: number;
  priceRange: string;
  establishedYear?: string;
  hours: BusinessHour[];
  services: BusinessService[];
  highlights: string[];
  reviews: BusinessReview[];
  theme: SiteTheme;
  heroImage?: string;
  sources?: GroundingSource[];
  claimed?: boolean;
  isShowcase?: boolean;
  createdAt: string;
}

export interface ClaimSubmission {
  id: string;
  businessName: string;
  slug: string;
  googleProfileUrl: string;
  ownerPhone: string;
  ownerEmail: string;
  city: string;
  submittedAt: string;
}
