import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Chamunda Head Reparing – Gondal, Rajkot",
    short_name: "Chamunda Head",
    description:
      "25+ years experience in car and diesel engine head repair, reconditioning, restoration and sales in Gondal, Rajkot, Gujarat.",
    start_url: "/",
    display: "standalone",
    background_color: "#08090B",
    theme_color: "#FF6A00",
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
  };
}
