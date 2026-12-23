export type VehicleCategory = "car" | "diesel";
export type Condition = "New" | "Reconditioned";
export type Availability = "in-stock" | "enquire" | "out-of-stock";
export type ProductType = "head" | "valve" | "guide" | "seat" | "other";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: VehicleCategory;
  type: ProductType;
  brand: string;
  model: string;
  engineModel: string;
  engineCode: string;
  engineType: "Petrol" | "Diesel";
  condition: Condition;
  partNumber: string;
  /** Demo price in INR. null = price on request. NOT a real quotation. */
  price: number | null;
  availability: Availability;
  description: string;
  images: string[];
  isDemo: true;
}

export interface Service {
  slug: string;
  title: string;
  short: string;
  description: string;
  suitable: string[];
  process: { title: string; text: string }[];
  image: string;
  icon: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: "Damaged" | "Reconditioned" | "Restored" | "Machining" | "Components";
  image: string;
  images?: string[];
  isPlaceholder: true;
}

export function getGalleryImages(item: Pick<GalleryItem, "image" | "images">): string[] {
  const list = Array.isArray(item.images) && item.images.length > 0 ? item.images : [item.image];
  return list.filter((src): src is string => typeof src === "string" && src.length > 0);
}

export interface TrackingRecord {
  reference: string;
  vehicle: string;
  service: string;
  stage: number;
  updated: string;
}
