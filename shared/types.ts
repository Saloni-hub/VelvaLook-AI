export type LookCategory = "hairstyle" | "makeup" | "bridal";

export interface LookOption {
  id: string;
  name: string;
  category: LookCategory;
  description: string;
  tags: string[];
  imageUrl: string;
}

export interface StyleRecommendation {
  title: string;
  description: string;
  whyItWorks: string;
  maintenanceTips: string;
  salonServices: string[];
}

export interface AnalysisResult {
  faceShape: string;
  skinTone: string;
  hairType: string;
  features: string[];
  summary: string;
}

export interface SalonProfessional {
  id: string;
  name: string;
  title: string;
  salon: string;
  location: string;
  rating: number;
  reviewCount: number;
  specialties: LookCategory[];
  services: string[];
  priceRange: string;
  imageUrl: string;
  availableSlots: string[];
}

export interface BookingRequest {
  professionalId: string;
  service: string;
  date: string;
  time: string;
  lookPreference?: string;
  notes?: string;
}
