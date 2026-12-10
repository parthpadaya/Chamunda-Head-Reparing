import type { GalleryItem, TrackingRecord } from "@/types";

export const GALLERY: GalleryItem[] = [
  { id: "g1", title: "Damaged cylinder head (sample)", category: "Damaged", image: "/images/before-damaged.jpg", isPlaceholder: true },
  { id: "g2", title: "Reconditioned cylinder head (sample)", category: "Reconditioned", image: "/images/after-restored.jpg", isPlaceholder: true },
  { id: "g3", title: "Restored aluminium head (sample)", category: "Restored", image: "/images/hero-head.jpg", isPlaceholder: true },
  { id: "g4", title: "Resurfacing machine work (sample)", category: "Machining", image: "/images/workshop-machining.jpg", isPlaceholder: true },
  { id: "g5", title: "Valves and seats (sample)", category: "Components", image: "/images/valves.jpg", isPlaceholder: true },
  { id: "g6", title: "Diesel head (sample)", category: "Restored", image: "/images/diesel-head.jpg", isPlaceholder: true },
  { id: "g7", title: "Inspection and measuring (sample)", category: "Machining", image: "/images/inspection.jpg", isPlaceholder: true },
  { id: "g8", title: "Valve guides and springs (sample)", category: "Components", image: "/images/engine-parts.jpg", isPlaceholder: true },
  { id: "g9", title: "Car cylinder head (sample)", category: "Reconditioned", image: "/images/car-head.jpg", isPlaceholder: true },
  { id: "g10", title: "Honda i-VTEC cylinder head (sample)", category: "Restored", image: "/images/head-honda-city.jpg", isPlaceholder: true },
  { id: "g11", title: "Commercial diesel head restoration (sample)", category: "Reconditioned", image: "/images/head-tata-407.jpg", isPlaceholder: true },
  { id: "g12", title: "DOHC 16V diesel head machining (sample)", category: "Machining", image: "/images/head-swift-diesel.jpg", isPlaceholder: true },
];

export const GALLERY_CATEGORIES = ["All", "Damaged", "Reconditioned", "Restored", "Machining", "Components"] as const;

/** DEMO tracking records – replace with a database lookup when a backend is connected. */
export const TRACKING_STAGES = [
  "Request Received",
  "Inspection",
  "Repair in Progress",
  "Quality Checking",
  "Completed",
  "Ready for Collection",
];

export const DEMO_TRACKING: TrackingRecord[] = [
  { reference: "CHR-DEMO-1001", vehicle: "Demo – Diesel SUV", service: "Cylinder Head Reconditioning", stage: 2, updated: "Demo record" },
  { reference: "CHR-DEMO-1002", vehicle: "Demo – Petrol Hatchback", service: "Cylinder Head Resurfacing", stage: 4, updated: "Demo record" },
  { reference: "CHR-DEMO-1003", vehicle: "Demo – Light Truck", service: "Valve Seat Repair", stage: 5, updated: "Demo record" },
];

export const REVIEWS = [
  { name: "Customer Name (placeholder)", rating: 5, vehicle: "Vehicle details", text: "Placeholder: a genuine customer review will appear here once the shop collects and approves one." },
  { name: "Customer Name (placeholder)", rating: 5, vehicle: "Vehicle details", text: "Placeholder: this slot is reserved for a real customer’s words about their engine head repair experience." },
  { name: "Customer Name (placeholder)", rating: 5, vehicle: "Vehicle details", text: "Placeholder: no real testimonials have been published yet. Please do not treat these cards as real feedback." },
];
