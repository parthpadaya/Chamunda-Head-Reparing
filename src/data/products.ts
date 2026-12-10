import type { Product } from "@/types";

type Seed = Omit<Product, "isDemo" | "slug" | "images"> & { images?: string[] };

const gCar = (main: string) => [main, "/images/after-restored.jpg", "/images/hero-head.jpg"];
const gDiesel = (main: string) => [main, "/images/workshop-machining.jpg", "/images/before-damaged.jpg"];
const valves = ["/images/valves.jpg", "/images/engine-parts.jpg"];
const parts = ["/images/engine-parts.jpg", "/images/valves.jpg"];

const D = "Sample listing for layout demonstration. Compatibility, stock and price are NOT verified – please enquire with the shop.";

const seeds: Seed[] = [
  { id: "p01", name: "Petrol Cylinder Head – Swift 1.2", category: "car", type: "head", brand: "Maruti Suzuki", model: "Swift", engineModel: "1.2 K-Series", engineCode: "K12M", engineType: "Petrol", condition: "Reconditioned", partNumber: "DEMO-CH-0001", price: 14500, availability: "in-stock", description: D, images: gCar("/images/car-head.jpg") },
  { id: "p02", name: "Petrol Cylinder Head – i20 1.2", category: "car", type: "head", brand: "Hyundai", model: "i20", engineModel: "1.2 Kappa", engineCode: "G4LA", engineType: "Petrol", condition: "Reconditioned", partNumber: "DEMO-CH-0002", price: null, availability: "enquire", description: D, images: gCar("/images/head-hyundai-i20.jpg") },
  { id: "p03", name: "Petrol Cylinder Head – City 1.5", category: "car", type: "head", brand: "Honda", model: "City", engineModel: "1.5 i-VTEC", engineCode: "L15A", engineType: "Petrol", condition: "New", partNumber: "DEMO-CH-0003", price: 28900, availability: "enquire", description: D, images: gCar("/images/head-honda-city.jpg") },
  { id: "p04", name: "Diesel Cylinder Head – Swift 1.3 DDiS", category: "diesel", type: "head", brand: "Maruti Suzuki", model: "Swift", engineModel: "1.3 DDiS", engineCode: "D13A", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0004", price: 17800, availability: "in-stock", description: D, images: gDiesel("/images/head-swift-diesel.jpg") },
  { id: "p05", name: "Diesel Cylinder Head – Innova 2.5", category: "diesel", type: "head", brand: "Toyota", model: "Innova", engineModel: "2.5 D-4D", engineCode: "2KD-FTV", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0005", price: null, availability: "enquire", description: D, images: gDiesel("/images/head-innova.jpg") },
  { id: "p06", name: "Diesel Cylinder Head – Bolero mHawk", category: "diesel", type: "head", brand: "Mahindra", model: "Bolero", engineModel: "2.5 mHawk", engineCode: "D70", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0006", price: 21500, availability: "out-of-stock", description: D, images: gDiesel("/images/head-bolero.jpg") },
  { id: "p07", name: "Diesel Cylinder Head – Scorpio mHawk", category: "diesel", type: "head", brand: "Mahindra", model: "Scorpio", engineModel: "2.2 mHawk", engineCode: "mHawk 2.2", engineType: "Diesel", condition: "New", partNumber: "DEMO-DH-0007", price: 38200, availability: "enquire", description: D, images: gDiesel("/images/head-scorpio.jpg") },
  { id: "p08", name: "Diesel Cylinder Head – EcoSport 1.5", category: "diesel", type: "head", brand: "Ford", model: "EcoSport", engineModel: "1.5 TDCi", engineCode: "XUCA", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0008", price: null, availability: "enquire", description: D, images: gDiesel("/images/head-ecosport-tdci.jpg") },
  { id: "p09", name: "Diesel Cylinder Head – 407 Truck", category: "diesel", type: "head", brand: "Tata", model: "407", engineModel: "497 TC", engineCode: "497TC", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0009", price: 19900, availability: "in-stock", description: D, images: gDiesel("/images/head-tata-407.jpg") },
  { id: "p10", name: "Petrol Cylinder Head – Alto 800", category: "car", type: "head", brand: "Maruti Suzuki", model: "Alto 800", engineModel: "0.8 F8D", engineCode: "F8D", engineType: "Petrol", condition: "Reconditioned", partNumber: "DEMO-CH-0010", price: 9800, availability: "in-stock", description: D, images: gCar("/images/head-alto-800.jpg") },
  { id: "p11", name: "Engine Valve Set (Intake / Exhaust)", category: "car", type: "valve", brand: "Maruti Suzuki", model: "Swift", engineModel: "1.2 K-Series", engineCode: "K12M", engineType: "Petrol", condition: "New", partNumber: "DEMO-VL-0011", price: 3200, availability: "enquire", description: D, images: valves },
  { id: "p12", name: "Valve Guide Set", category: "diesel", type: "guide", brand: "Toyota", model: "Innova", engineModel: "2.5 D-4D", engineCode: "2KD-FTV", engineType: "Diesel", condition: "New", partNumber: "DEMO-VG-0012", price: 1850, availability: "enquire", description: D, images: parts },
  { id: "p13", name: "Valve Seat Insert Set", category: "diesel", type: "seat", brand: "Mahindra", model: "Bolero", engineModel: "2.5 mHawk", engineCode: "D70", engineType: "Diesel", condition: "New", partNumber: "DEMO-VS-0013", price: null, availability: "enquire", description: D, images: parts },
  { id: "p14", name: "Head Bolt & Spring Kit", category: "car", type: "other", brand: "Hyundai", model: "i20", engineModel: "1.2 Kappa", engineCode: "G4LA", engineType: "Petrol", condition: "New", partNumber: "DEMO-OT-0014", price: 1450, availability: "in-stock", description: D, images: parts },
  { id: "p15", name: "Petrol Cylinder Head – Wagon R 1.0", category: "car", type: "head", brand: "Maruti Suzuki", model: "Wagon R", engineModel: "1.0 K10B", engineCode: "K10B", engineType: "Petrol", condition: "Reconditioned", partNumber: "DEMO-CH-0015", price: 11200, availability: "in-stock", description: D, images: gCar("/images/head-alto-800.jpg") },
  { id: "p16", name: "Petrol Cylinder Head – Baleno 1.2", category: "car", type: "head", brand: "Maruti Suzuki", model: "Baleno", engineModel: "1.2 DualJet", engineCode: "K12N", engineType: "Petrol", condition: "Reconditioned", partNumber: "DEMO-CH-0016", price: 15800, availability: "enquire", description: D, images: gCar("/images/after-restored.jpg") },
  { id: "p17", name: "Diesel Cylinder Head – Dzire 1.3 DDiS", category: "diesel", type: "head", brand: "Maruti Suzuki", model: "Dzire", engineModel: "1.3 DDiS", engineCode: "D13A", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0017", price: 17800, availability: "in-stock", description: D, images: gDiesel("/images/head-swift-diesel.jpg") },
  { id: "p18", name: "Diesel Cylinder Head – Ertiga 1.3 DDiS", category: "diesel", type: "head", brand: "Maruti Suzuki", model: "Ertiga", engineModel: "1.3 DDiS", engineCode: "D13A", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0018", price: 18500, availability: "enquire", description: D, images: gDiesel("/images/diesel-head.jpg") },
  { id: "p19", name: "Petrol Cylinder Head – Eeco 1.2", category: "car", type: "head", brand: "Maruti Suzuki", model: "Eeco", engineModel: "1.2 G12B", engineCode: "G12B", engineType: "Petrol", condition: "Reconditioned", partNumber: "DEMO-CH-0019", price: 12400, availability: "in-stock", description: D, images: gCar("/images/head-honda-city.jpg") },
  { id: "p20", name: "Diesel Cylinder Head – Creta 1.6 CRDi", category: "diesel", type: "head", brand: "Hyundai", model: "Creta", engineModel: "1.6 U2 CRDi", engineCode: "D4FB", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0020", price: 29500, availability: "enquire", description: D, images: gDiesel("/images/head-creta-crdi.jpg") },
  { id: "p21", name: "Diesel Cylinder Head – Verna 1.6 CRDi", category: "diesel", type: "head", brand: "Hyundai", model: "Verna", engineModel: "1.6 U2 CRDi", engineCode: "D4FB", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0021", price: 28500, availability: "enquire", description: D, images: gDiesel("/images/head-vw-tdi.jpg") },
  { id: "p22", name: "Petrol Cylinder Head – Grand i10 1.2", category: "car", type: "head", brand: "Hyundai", model: "Grand i10", engineModel: "1.2 Kappa", engineCode: "G4LA", engineType: "Petrol", condition: "Reconditioned", partNumber: "DEMO-CH-0022", price: 14200, availability: "in-stock", description: D, images: gCar("/images/head-hyundai-i20.jpg") },
  { id: "p23", name: "Petrol Cylinder Head – Santro 1.1", category: "car", type: "head", brand: "Hyundai", model: "Santro", engineModel: "1.1 Epsilon", engineCode: "G4HG", engineType: "Petrol", condition: "Reconditioned", partNumber: "DEMO-CH-0023", price: 10500, availability: "in-stock", description: D, images: gCar("/images/hero-head.jpg") },
  { id: "p24", name: "Diesel Cylinder Head – Venue 1.5 CRDi", category: "diesel", type: "head", brand: "Hyundai", model: "Venue", engineModel: "1.5 U2 CRDi", engineCode: "D4FA", engineType: "Diesel", condition: "New", partNumber: "DEMO-DH-0024", price: null, availability: "enquire", description: D, images: gDiesel("/images/head-creta-crdi.jpg") },
  { id: "p25", name: "Diesel Cylinder Head – Nexon 1.5", category: "diesel", type: "head", brand: "Tata", model: "Nexon", engineModel: "1.5 Revotorq", engineCode: "1.5RTQ", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0025", price: 24500, availability: "enquire", description: D, images: gDiesel("/images/head-ecosport-tdci.jpg") },
  { id: "p26", name: "Petrol Cylinder Head – Tiago 1.2", category: "car", type: "head", brand: "Tata", model: "Tiago", engineModel: "1.2 Revotron", engineCode: "1.2RTN", engineType: "Petrol", condition: "Reconditioned", partNumber: "DEMO-CH-0026", price: 13500, availability: "in-stock", description: D, images: gCar("/images/head-alto-800.jpg") },
  { id: "p27", name: "Diesel Cylinder Head – Indica / Vista", category: "diesel", type: "head", brand: "Tata", model: "Indica", engineModel: "1.4 CR4 / TDi", engineCode: "475IDT", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0027", price: 15500, availability: "in-stock", description: D, images: gDiesel("/images/head-bolero.jpg") },
  { id: "p28", name: "Diesel Cylinder Head – Harrier / Safari 2.0", category: "diesel", type: "head", brand: "Tata", model: "Harrier", engineModel: "2.0 Kryotec", engineCode: "2.0MJD", engineType: "Diesel", condition: "New", partNumber: "DEMO-DH-0028", price: null, availability: "enquire", description: D, images: gDiesel("/images/head-scorpio.jpg") },
  { id: "p29", name: "Diesel Cylinder Head – Ace / Magic", category: "diesel", type: "head", brand: "Tata", model: "Ace", engineModel: "0.7 IDI / DICOR", engineCode: "275IDI", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0029", price: 11800, availability: "in-stock", description: D, images: gDiesel("/images/head-tata-407.jpg") },
  { id: "p30", name: "Diesel Cylinder Head – XUV500 mHawk", category: "diesel", type: "head", brand: "Mahindra", model: "XUV500", engineModel: "2.2 mHawk", engineCode: "mHawk140", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0030", price: 31500, availability: "enquire", description: D, images: gDiesel("/images/head-scorpio.jpg") },
  { id: "p31", name: "Diesel Cylinder Head – XUV700 / Thar 2.2", category: "diesel", type: "head", brand: "Mahindra", model: "Thar", engineModel: "2.2 mHawk", engineCode: "mHawk130", engineType: "Diesel", condition: "New", partNumber: "DEMO-DH-0031", price: null, availability: "enquire", description: D, images: gDiesel("/images/head-innova.jpg") },
  { id: "p32", name: "Diesel Cylinder Head – Innova Crysta 2.4", category: "diesel", type: "head", brand: "Toyota", model: "Innova Crysta", engineModel: "2.4 GD", engineCode: "2GD-FTV", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0032", price: 39500, availability: "enquire", description: D, images: gDiesel("/images/head-innova.jpg") },
  { id: "p33", name: "Diesel Cylinder Head – Fortuner 3.0", category: "diesel", type: "head", brand: "Toyota", model: "Fortuner", engineModel: "3.0 D-4D", engineCode: "1KD-FTV", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0033", price: 44000, availability: "enquire", description: D, images: gDiesel("/images/diesel-head.jpg") },
  { id: "p34", name: "Diesel Cylinder Head – Etios 1.4 D-4D", category: "diesel", type: "head", brand: "Toyota", model: "Etios", engineModel: "1.4 D-4D", engineCode: "1ND-TV", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0034", price: 21000, availability: "in-stock", description: D, images: gDiesel("/images/head-swift-diesel.jpg") },
  { id: "p35", name: "Diesel Cylinder Head – Amaze 1.5 i-DTEC", category: "diesel", type: "head", brand: "Honda", model: "Amaze", engineModel: "1.5 i-DTEC", engineCode: "N15A1", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0035", price: 24800, availability: "enquire", description: D, images: gDiesel("/images/head-creta-crdi.jpg") },
  { id: "p36", name: "Diesel Cylinder Head – Seltos 1.5 CRDi", category: "diesel", type: "head", brand: "Kia", model: "Seltos", engineModel: "1.5 CRDi VGT", engineCode: "D4FA", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0036", price: null, availability: "enquire", description: D, images: gDiesel("/images/head-vw-tdi.jpg") },
  { id: "p37", name: "Petrol Cylinder Head – Sonet 1.2", category: "car", type: "head", brand: "Kia", model: "Sonet", engineModel: "1.2 Smartstream", engineCode: "G4LA", engineType: "Petrol", condition: "New", partNumber: "DEMO-CH-0037", price: 26500, availability: "enquire", description: D, images: gCar("/images/head-hyundai-i20.jpg") },
  { id: "p38", name: "Diesel Cylinder Head – Polo / Vento 1.5 TDI", category: "diesel", type: "head", brand: "Volkswagen", model: "Polo", engineModel: "1.5 TDI", engineCode: "CWXC", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0038", price: 32500, availability: "enquire", description: D, images: gDiesel("/images/head-vw-tdi.jpg") },
  { id: "p39", name: "Petrol Cylinder Head – Taigun / Virtus 1.0 TSI", category: "car", type: "head", brand: "Volkswagen", model: "Taigun", engineModel: "1.0 TSI", engineCode: "DLAC", engineType: "Petrol", condition: "New", partNumber: "DEMO-CH-0039", price: null, availability: "enquire", description: D, images: gCar("/images/head-alto-800.jpg") },
  { id: "p40", name: "Diesel Cylinder Head – Rapid / Octavia TDI", category: "diesel", type: "head", brand: "Skoda", model: "Rapid", engineModel: "1.5 / 1.6 TDI", engineCode: "CLNA", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0040", price: 31800, availability: "enquire", description: D, images: gDiesel("/images/head-vw-tdi.jpg") },
  { id: "p41", name: "Diesel Cylinder Head – Duster 1.5 dCi", category: "diesel", type: "head", brand: "Renault", model: "Duster", engineModel: "1.5 dCi", engineCode: "K9K", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0041", price: 23500, availability: "in-stock", description: D, images: gDiesel("/images/head-ecosport-tdci.jpg") },
  { id: "p42", name: "Petrol Cylinder Head – Kwid 1.0", category: "car", type: "head", brand: "Renault", model: "Kwid", engineModel: "1.0 SCe", engineCode: "B4D", engineType: "Petrol", condition: "Reconditioned", partNumber: "DEMO-CH-0042", price: 11900, availability: "enquire", description: D, images: gCar("/images/head-alto-800.jpg") },
  { id: "p43", name: "Petrol Cylinder Head – Magnite 1.0", category: "car", type: "head", brand: "Nissan", model: "Magnite", engineModel: "1.0 B4D / Turbo", engineCode: "HRA0", engineType: "Petrol", condition: "New", partNumber: "DEMO-CH-0043", price: null, availability: "enquire", description: D, images: gCar("/images/car-head.jpg") },
  { id: "p44", name: "Diesel Cylinder Head – Figo 1.4 / 1.5 TDCi", category: "diesel", type: "head", brand: "Ford", model: "Figo", engineModel: "1.5 TDCi", engineCode: "F6JD", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0044", price: 19200, availability: "in-stock", description: D, images: gDiesel("/images/head-ecosport-tdci.jpg") },
  { id: "p45", name: "Diesel Cylinder Head – Beat 1.0 TCDi", category: "diesel", type: "head", brand: "Chevrolet", model: "Beat", engineModel: "1.0 XSDE", engineCode: "XSDE", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0045", price: 16200, availability: "enquire", description: D, images: gDiesel("/images/head-swift-diesel.jpg") },
  { id: "p46", name: "Diesel Cylinder Head – Tavera 2.5", category: "diesel", type: "head", brand: "Chevrolet", model: "Tavera", engineModel: "2.5 Direct Injection", engineCode: "4JA1", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0046", price: 22400, availability: "in-stock", description: D, images: gDiesel("/images/head-bolero.jpg") },
  { id: "p47", name: "Diesel Cylinder Head – Hector 2.0", category: "diesel", type: "head", brand: "MG Motor", model: "Hector", engineModel: "2.0 Multijet", engineCode: "2.0MJD", engineType: "Diesel", condition: "New", partNumber: "DEMO-DH-0047", price: null, availability: "enquire", description: D, images: gDiesel("/images/head-creta-crdi.jpg") },
  { id: "p48", name: "Diesel Cylinder Head – Compass 2.0", category: "diesel", type: "head", brand: "Jeep", model: "Compass", engineModel: "2.0 Multijet II", engineCode: "55283099", engineType: "Diesel", condition: "New", partNumber: "DEMO-DH-0048", price: null, availability: "enquire", description: D, images: gDiesel("/images/head-scorpio.jpg") },
  { id: "p49", name: "Diesel Cylinder Head – D-Max 2.5", category: "diesel", type: "head", brand: "Isuzu", model: "D-Max", engineModel: "2.5 Ddi", engineCode: "4JK1", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0049", price: 34500, availability: "enquire", description: D, images: gDiesel("/images/head-innova.jpg") },
  { id: "p50", name: "Diesel Cylinder Head – Dost 1.5 TD", category: "diesel", type: "head", brand: "Ashok Leyland", model: "Dost", engineModel: "1.5 TDCR", engineCode: "P15", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0050", price: 18900, availability: "in-stock", description: D, images: gDiesel("/images/head-bolero.jpg") },
  { id: "p51", name: "Diesel Cylinder Head – Force Traveller", category: "diesel", type: "head", brand: "Force Motors", model: "Traveller", engineModel: "2.6 FM CRDi", engineCode: "FM2.6", engineType: "Diesel", condition: "Reconditioned", partNumber: "DEMO-DH-0051", price: 26800, availability: "in-stock", description: D, images: gDiesel("/images/head-tata-407.jpg") },
];

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const PRODUCTS: Product[] = seeds.map((s) => ({
  ...s,
  images: s.images ?? gCar("/images/car-head.jpg"),
  slug: `${slugify(s.name)}-${s.id}`,
  isDemo: true,
}));

export const getProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
export const getProductById = (id: string) => PRODUCTS.find((p) => p.id === id);

export const typeLabel: Record<string, string> = {
  head: "Engine Head",
  valve: "Valves",
  guide: "Valve Guides",
  seat: "Valve Seats",
  other: "Other Components",
};

export const availabilityLabel: Record<string, string> = {
  "in-stock": "In stock (demo)",
  enquire: "Enquire for availability",
  "out-of-stock": "Out of stock (demo)",
};

export function formatPrice(p: number | null) {
  return p == null ? "Price on request" : `₹${p.toLocaleString("en-IN")}`;
}

export function relatedProducts(p: Product, n = 4) {
  return PRODUCTS.filter((x) => x.id !== p.id)
    .map((x) => ({ x, score: (x.category === p.category ? 2 : 0) + (x.brand === p.brand ? 2 : 0) + (x.type === p.type ? 1 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((r) => r.x);
}

export function searchProducts(q: string, list: Product[] = PRODUCTS) {
  const t = q.trim().toLowerCase();
  if (!t) return list;
  const words = t.split(/\s+/);
  return list.filter((p) => {
    const hay = [p.name, p.brand, p.model, p.engineModel, p.engineCode, p.partNumber, p.engineType, p.condition].join(" ").toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}
