import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Journal NFC Archive",
    short_name: "Journal Archive",
    description: "A private NFC-linked archive for physical journals.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f0e8",
    theme_color: "#485b47",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
