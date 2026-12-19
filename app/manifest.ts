import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Èló",
    short_name: "Èló",
    description: "Simple sales and stock for your shop.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1e90ff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
