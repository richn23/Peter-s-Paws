import type { MetadataRoute } from "next";

// Lets people add Peter's Paws to their home screen, where it opens full screen like an app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Peter's Paws",
    short_name: "Peter's Paws",
    description: "Looking out for the cats of The Gardens, together.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f2e7",
    theme_color: "#1f4d33",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
