import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Chamunda Head Reparing – Gondal, Rajkot",
    short_name: "Chamunda Head",
    description:
      "25+ years experience in car and diesel engine head repair, reconditioning, restoration and sales in Gondal, Rajkot, Gujarat.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#08090B",
    theme_color: "#FF6A00",
    categories: ["automotive", "shopping", "business"],
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
    shortcuts: [
      {
        name: "Shop Engine Heads",
        short_name: "Products",
        url: "/products",
        icons: [{ src: "/icon-96.png", sizes: "96x96", type: "image/png" }],
      },
      {
        name: "Repair Quote",
        short_name: "Repair Quote",
        url: "/repair-enquiry",
        icons: [{ src: "/icon-96.png", sizes: "96x96", type: "image/png" }],
      },
      {
        name: "Track Repair",
        short_name: "Track",
        url: "/repair-tracking",
        icons: [{ src: "/icon-96.png", sizes: "96x96", type: "image/png" }],
      },
    ],
  };
}
