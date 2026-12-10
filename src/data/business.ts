export const BUSINESS = {
  name: "Chamunda Head Reparing",
  shortName: "CHAMUNDA",
  phone: "9825035374",
  phoneDisplay: "98250 35374",
  tel: "tel:+919825035374",
  whatsapp: "https://wa.me/919825035374",
  addressLines: ["Opposite Bus Stand", "Gondal, Rajkot", "Gujarat, India"],
  address: "Opposite Bus Stand, Gondal, Rajkot, Gujarat, India",
  tagline: "PRECISION REPAIR. PERFECT PERFORMANCE.",
  support: "Your Trusted Destination for Car & Diesel Engine Head Repair and Sales.",
  mapQuery: "Chamunda Head Reparing, Opposite Bus Stand, Gondal, Rajkot, Gujarat, India",
  // Editable placeholders – update when the owner confirms real timings.
  hours: [
    { day: "Monday – Saturday", time: "Timings to be confirmed by the shop" },
    { day: "Sunday", time: "Please call to confirm" },
  ],
} as const;

export const MAP_EMBED = `https://www.google.com/maps?q=${encodeURIComponent(BUSINESS.mapQuery)}&output=embed`;
export const MAP_DIRECTIONS = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(BUSINESS.mapQuery)}`;

export type WaKind = "repair" | "product" | "general";

export function waLink(message: string) {
  return `${BUSINESS.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const WA_MESSAGES: Record<WaKind, string> = {
  repair:
    "Hello Chamunda Head Reparing, I would like to enquire about engine head repair. Vehicle: ____ Engine: ____ Problem: ____",
  product:
    "Hello Chamunda Head Reparing, I would like to enquire about an engine head / component from your website.",
  general: "Hello Chamunda Head Reparing, I would like to know more about your services.",
};

export const NAV = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  {
    label: "Services",
    href: "/services",
    children: [
      { label: "All Services", href: "/services" },
      { label: "Car Engine Heads", href: "/car-engine-heads" },
      { label: "Diesel Engine Heads", href: "/diesel-engine-heads" },
      { label: "Repair Tracking", href: "/repair-tracking" },
    ],
  },
  {
    label: "Products",
    href: "/products",
    children: [
      { label: "All Products", href: "/products" },
      { label: "Car Engine Heads", href: "/products?category=car" },
      { label: "Diesel Engine Heads", href: "/products?category=diesel" },
      { label: "Reconditioned Heads", href: "/products?condition=Reconditioned" },
      { label: "Valves & Components", href: "/products?type=other" },
    ],
  },
  { label: "Our Work", href: "/our-work" },
  { label: "Contact", href: "/contact" },
] as const;
