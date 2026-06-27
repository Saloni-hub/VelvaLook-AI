export type LookCategory = "hairstyle" | "makeup" | "bridal" | "hair-color" | "nails";

export type CulturalStyle =
  | "south-indian"
  | "north-indian"
  | "christian"
  | "boho"
  | "modern"
  | "traditional";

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
  category?: LookCategory;
  imageUrl?: string;
  parlorLookId?: string;
  stylistId?: string;
}

export interface AnalysisResult {
  faceShape: string;
  skinTone: string;
  hairType: string;
  hairColor?: string;
  nailState?: string;
  handsVisible?: boolean;
  features: string[];
  summary: string;
}

export interface BeforeAfter {
  before: string;
  after: string;
  caption: string;
  stylistId: string;
}

export interface Parlor {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  location: string;
  phone: string;
  verified: boolean;
  rating: number;
  reviewCount: number;
  brandColor: string;
  logoEmoji: string;
  culturalSpecialties: CulturalStyle[];
  categories: LookCategory[];
  description: string;
  imageUrl: string;
  beforeAfterGallery: BeforeAfter[];
}

export interface ParlorLook {
  id: string;
  parlorId: string;
  stylistId: string;
  stylistName: string;
  name: string;
  category: LookCategory;
  culturalStyle?: CulturalStyle;
  description: string;
  imageUrl: string;
  duration: string;
  price: number;
  tags: string[];
}

export interface SalonProfessional {
  id: string;
  parlorId: string;
  name: string;
  title: string;
  salon: string;
  location: string;
  rating: number;
  reviewCount: number;
  specialties: LookCategory[];
  culturalSpecialties: CulturalStyle[];
  services: string[];
  priceRange: string;
  imageUrl: string;
  availableSlots: string[];
  portfolioLookIds: string[];
}

export interface BridalPackage {
  id: string;
  parlorId: string;
  parlorName: string;
  name: string;
  description: string;
  events: { name: string; service: string; price: number; duration: string }[];
  totalPrice: number;
  includesTrial: boolean;
  culturalStyle: CulturalStyle;
}

export interface RetailProduct {
  id: string;
  parlorId: string;
  name: string;
  category: "skincare" | "haircare" | "makeup";
  price: number;
  description: string;
  forSkinTones: string[];
  forHairTypes: string[];
  imageUrl: string;
}

export interface ClientProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  allergies: string[];
  pastTreatments: { date: string; service: string; parlorId: string; notes: string }[];
  preferredLooks: string[];
  lastVisit?: {
    parlorId: string;
    parlorName: string;
    date: string;
    service: string;
    stylistId: string;
    stylistName: string;
  };
  notes: string;
}

export interface StylistBrief {
  clientName: string;
  clientEmail?: string;
  analysis?: AnalysisResult;
  chosenLook?: {
    title: string;
    previewUrl?: string;
    description: string;
    parlorLookId?: string;
  };
  preferences: string;
  allergies: string[];
  service: string;
  date: string;
  time: string;
  packageName?: string;
}

export interface BookingRequest {
  professionalId: string;
  parlorId: string;
  service: string;
  date: string;
  time: string;
  clientName: string;
  clientEmail?: string;
  clientId?: string;
  lookPreference?: string;
  notes?: string;
  packageId?: string;
  stylistBrief?: StylistBrief;
}

export interface BookingRecord extends BookingRequest {
  bookingId: string;
  status: "pending" | "confirmed" | "completed";
  createdAt: string;
}

export interface ParlorReview {
  id: string;
  parlorId: string;
  stylistId: string;
  clientName: string;
  rating: number;
  comment: string;
  verified: boolean;
  date: string;
}

export interface DashboardStats {
  parlorId: string;
  totalBookings: number;
  pendingBookings: number;
  completedBookings: number;
  popularLooks: { lookId: string; name: string; previews: number }[];
  leadsThisMonth: number;
  revenueEstimate: number;
}

export const CULTURAL_LABELS: Record<CulturalStyle, string> = {
  "south-indian": "South Indian",
  "north-indian": "North Indian",
  christian: "Christian Bridal",
  boho: "Boho",
  modern: "Modern",
  traditional: "Traditional",
};
