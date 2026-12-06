import type { MetadataRoute } from "next";
import { personal, seo } from "@/lib/config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${personal.name} — Engineering Portfolio`,
    short_name: personal.brand,
    description: seo.description,
    start_url: "/",
    display: "standalone",
    background_color: "#08090B",
    theme_color: "#00D9FF",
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
      },
    ],
  };
}
