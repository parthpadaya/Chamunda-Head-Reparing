import type { Service } from "@/types";

const baseProcess = (extra: string) => [
  { title: "Inspection", text: "The head is inspected visually and measured to understand its actual condition." },
  { title: "Assessment", text: "Findings decide which work, if any, is needed. Not every head needs every step." },
  { title: "Workshop Work", text: extra },
  { title: "Final Check", text: "The finished work is checked before the head is handed back." },
];

export const SERVICES: Service[] = [
  {
    slug: "cylinder-head-repair",
    title: "Cylinder Head Repair",
    short: "Inspection-led repair of car and diesel cylinder heads suffering from damage or wear.",
    description:
      "Cylinder head repair starts with understanding what is actually wrong. After inspection, the workshop decides which repair route suits your head, based on the type of damage and the engine it belongs to.",
    suitable: ["Overheated engines", "Heads with gasket-face damage", "Worn or damaged head components", "Car and diesel engine heads"],
    process: baseProcess("Repair and machining are carried out according to the damage found during inspection."),
    image: "/images/hero-head.jpg",
    icon: "wrench",
  },
  {
    slug: "cylinder-head-reconditioning",
    title: "Cylinder Head Reconditioning",
    short: "Bring a worn head back towards serviceable condition through cleaning, checks and machining.",
    description:
      "Reconditioning restores a used head so it can return to service. The scope depends on inspection – cleaning, measuring, machining and component work are chosen per head.",
    suitable: ["High-mileage engines", "Heads removed during engine overhaul", "Carbon-heavy heads", "Diesel and petrol heads"],
    process: baseProcess("Cleaning, machining and component reconditioning are performed as required by the inspection."),
    image: "/images/after-restored.jpg",
    icon: "settings",
  },
  {
    slug: "cylinder-head-resurfacing",
    title: "Cylinder Head Resurfacing",
    short: "Restore a flat, clean gasket surface so the head can seal properly against the block.",
    description:
      "A head that has overheated can lose flatness. Resurfacing machines the gasket face; whether it is suitable depends on measured flatness and remaining material.",
    suitable: ["Warped gasket faces", "Repeated head gasket concerns", "Scored or pitted surfaces"],
    process: baseProcess("The gasket surface is machined only if measurements show it is appropriate."),
    image: "/images/workshop-machining.jpg",
    icon: "layers",
  },
  {
    slug: "valve-seat-repair",
    title: "Valve Seat Repair",
    short: "Correct worn or damaged valve seats so valves can seat and seal as intended.",
    description:
      "Valve seats can wear, pit or burn over time. After inspection, seats may be recut or otherwise corrected depending on their condition.",
    suitable: ["Poor valve sealing", "Pitted or burnt seats", "Heads being reconditioned"],
    process: baseProcess("Valve seats are corrected as the inspection indicates."),
    image: "/images/valves.jpg",
    icon: "disc",
  },
  {
    slug: "valve-guide-replacement",
    title: "Valve Guide Replacement",
    short: "Replace worn valve guides to restore proper valve alignment in the head.",
    description:
      "Worn valve guides allow excess valve movement. Guides can be checked during inspection and replaced when they are found to be worn.",
    suitable: ["Worn guides", "Valve stem play", "Heads receiving full reconditioning"],
    process: baseProcess("Worn guides are replaced and the head is checked afterwards."),
    image: "/images/engine-parts.jpg",
    icon: "cylinder",
  },
  {
    slug: "pressure-testing",
    title: "Pressure Testing",
    short: "Test a head for leaks that are not visible to the eye.",
    description:
      "Pressure testing helps confirm whether a head is leaking through hidden cracks or passages. It is often paired with crack inspection.",
    suitable: ["Coolant or oil loss concerns", "Suspected hidden cracks", "Post-repair verification"],
    process: baseProcess("The head is tested and the result guides the next decision."),
    image: "/images/inspection.jpg",
    icon: "gauge",
  },
  {
    slug: "crack-inspection",
    title: "Crack Inspection",
    short: "Look for cracks in the head so you know whether repair is sensible.",
    description:
      "Cracks can appear after overheating. Inspection identifies whether damage is present and whether repair is a sensible option for that head.",
    suitable: ["Overheated engines", "Suspected cracks", "Second-hand heads before fitting"],
    process: baseProcess("Inspection outcomes are explained to the customer along with the options."),
    image: "/images/before-damaged.jpg",
    icon: "search",
  },
  {
    slug: "engine-head-restoration",
    title: "Engine Head Restoration",
    short: "Full restoration approach for heads that need comprehensive attention.",
    description:
      "Restoration combines inspection, repair, machining and reconditioning when a head needs comprehensive work. The scope and quotation follow physical inspection.",
    suitable: ["Heavily worn heads", "Multi-issue heads", "Heads being prepared for resale or reuse"],
    process: baseProcess("A combination of the above services is applied, only where the head needs it."),
    image: "/images/after-restored.jpg",
    icon: "sparkles",
  },
];

export const getService = (slug: string) => SERVICES.find((s) => s.slug === slug);

export const PROCESS_STAGES = [
  { title: "Initial Inspection", text: "The head is received and visually inspected, with the vehicle and engine details noted.", image: "/images/inspection.jpg" },
  { title: "Damage Detection", text: "Cracks, warpage, valve and seat condition are checked to find out what the head actually needs.", image: "/images/before-damaged.jpg" },
  { title: "Repair and Machining", text: "Where inspection shows it is needed, repair and machining work is carried out.", image: "/images/workshop-machining.jpg" },
  { title: "Component Reconditioning", text: "Valves, seats, guides and related components are reconditioned or replaced as required.", image: "/images/engine-parts.jpg" },
  { title: "Quality Inspection", text: "The finished head is checked again before it leaves the workshop.", image: "/images/valves.jpg" },
  { title: "Final Delivery", text: "The head is handed back to you, ready for fitting into your engine.", image: "/images/after-restored.jpg" },
];
