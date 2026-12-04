import type { NextConfig } from "next";

/**
 * Front MYCA (Next.js) branché sur Magento en headless.
 * MAGENTO_INTERNAL_URL : adresse de Magento vue depuis le serveur Next (réseau Docker).
 * Les médias Magento sont servis sur le même domaine que le front (/media/...) grâce à une réécriture,
 * ce qui évite les soucis d'origine (local, ngrok, production).
 */
const magento = process.env.MAGENTO_INTERNAL_URL ?? "http://localhost:8088";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Magento fournit déjà des vignettes redimensionnées (cache catalogue).
    unoptimized: true,
  },
  // Anciennes URL Magento (polos.html, produit.html) → URL propres, sans perte de référencement.
  async redirects() {
    return [{ source: "/:path((?!media/|api/|_next/).+)\\.html", destination: "/:path", permanent: true }];
  },
  async rewrites() {
    return [{ source: "/media/:path*", destination: `${magento}/media/:path*` }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
