import { PRODUCTS } from "@/data/products";
import { SERVICES } from "@/data/services";
import { DEMO_TRACKING, GALLERY, REVIEWS } from "@/data/gallery";
import { BUSINESS } from "@/data/business";
import type { GalleryItem, Product, Service, TrackingRecord } from "@/types";
import type { ContactValues, RepairFormValues } from "@/lib/schemas";

export interface BusinessSettings {
  name: string;
  shortName: string;
  phone: string;
  phoneDisplay: string;
  address: string;
  tagline: string;
  support: string;
  mapQuery: string;
  hours: { day: string; time: string }[];
}

export interface HeroSettings {
  eyebrow: string;
  line1: string;
  line2: string;
  line3: string;
  subtitle: string;
  location: string;
}

export interface ReviewItem {
  name: string;
  rating: number;
  vehicle: string;
  text: string;
}

export interface RepairEnquiryRecord extends RepairFormValues {
  id: string;
  reference: string;
  fileNames: string[];
  status: "new" | "reviewed" | "quoted" | "in-tracking";
  createdAt: string;
}

export interface ContactMessageRecord extends ContactValues {
  id: string;
  status: "new" | "resolved";
  createdAt: string;
}

export interface OrderItemLine {
  productId: string;
  name: string;
  partNumber: string;
  qty: number;
  unitPrice: number | null;
}

export interface OrderRecord {
  id: string;
  reference: string;
  name: string;
  mobile: string;
  address?: string;
  fulfillment: "workshop-pickup" | "delivery-enquiry";
  notes?: string;
  items: OrderItemLine[];
  subtotal: number;
  status: "new" | "confirmed" | "ready" | "completed" | "cancelled";
  createdAt: string;
}

export interface PublicUserSummary {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  role: "customer" | "admin";
  loginCount: number;
  lastLoginAt?: string;
  createdAt: string;
}

export interface LoginEventRecord {
  id: string;
  userId: string;
  name: string;
  mobile: string;
  email?: string;
  role: "customer" | "admin";
  eventType: "login" | "register";
  device: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  audience: "public" | "admin" | "customer";
  targetMobile?: string;
  category:
    | "order"
    | "enquiry"
    | "message"
    | "login"
    | "product"
    | "service"
    | "gallery"
    | "review"
    | "tracking"
    | "system";
  title: string;
  message: string;
  href?: string;
  createdAt: string;
}

export interface SiteDataSnapshot {
  products: Product[];
  services: Service[];
  gallery: GalleryItem[];
  beforeAfter: { before: string; after: string };
  reviews: ReviewItem[];
  tracking: TrackingRecord[];
  enquiries: RepairEnquiryRecord[];
  messages: ContactMessageRecord[];
  orders: OrderRecord[];
  business: BusinessSettings;
  hero: HeroSettings;
}

export interface AdminSiteSnapshot extends SiteDataSnapshot {
  users: PublicUserSummary[];
  loginEvents: LoginEventRecord[];
  dbConnected: boolean;
}

export const AVAILABLE_IMAGES = [
  "/images/car-head.jpg",
  "/images/diesel-head.jpg",
  "/images/hero-head.jpg",
  "/images/before-damaged.jpg",
  "/images/after-restored.jpg",
  "/images/workshop-bench.jpg",
  "/images/workshop-machining.jpg",
  "/images/inspection.jpg",
  "/images/valves.jpg",
  "/images/engine-parts.jpg",
  "/images/head-hyundai-i20.jpg",
  "/images/head-honda-city.jpg",
  "/images/head-swift-diesel.jpg",
  "/images/head-innova.jpg",
  "/images/head-bolero.jpg",
  "/images/head-scorpio.jpg",
  "/images/head-ecosport-tdci.jpg",
  "/images/head-tata-407.jpg",
  "/images/head-alto-800.jpg",
  "/images/head-creta-crdi.jpg",
  "/images/head-vw-tdi.jpg",
] as const;

export const DEFAULT_BUSINESS: BusinessSettings = {
  name: BUSINESS.name,
  shortName: BUSINESS.shortName,
  phone: BUSINESS.phone,
  phoneDisplay: BUSINESS.phoneDisplay,
  address: BUSINESS.address,
  tagline: BUSINESS.tagline,
  support: BUSINESS.support,
  mapQuery: BUSINESS.mapQuery,
  hours: BUSINESS.hours.map((h) => ({ ...h })),
};

export const DEFAULT_HERO: HeroSettings = {
  eyebrow: "Car & Diesel Engine Head Specialists",
  line1: "ENGINEERING",
  line2: "PERFECTION.",
  line3: "RESTORING PERFORMANCE.",
  subtitle:
    "Professional Car & Diesel Engine Head Repair, Reconditioning and Quality Engine Head Sales at Chamunda Head Reparing.",
  location: "Gondal, Rajkot, Gujarat",
};

export function createDefaultSnapshot(): SiteDataSnapshot {
  return {
    products: PRODUCTS,
    services: SERVICES,
    gallery: GALLERY,
    beforeAfter: {
      before: "/images/before-damaged.jpg",
      after: "/images/after-restored.jpg",
    },
    reviews: REVIEWS,
    tracking: DEMO_TRACKING,
    enquiries: [],
    messages: [],
    orders: [],
    business: DEFAULT_BUSINESS,
    hero: DEFAULT_HERO,
  };
}

export function buildWaUrl(phone: string, message: string) {
  const digits = phone.replace(/\D/g, "");
  const full = digits.length === 10 ? `91${digits}` : digits || "919825035374";
  return `https://wa.me/${full}?text=${encodeURIComponent(message)}`;
}

export function buildTelUrl(phone: string) {
  const digits = phone.replace(/\D/g, "");
  const full = digits.length === 10 ? `+91${digits}` : digits ? `+${digits}` : "+919825035374";
  return `tel:${full}`;
}
