import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import { PathnameSync, UiProvider } from "@/components/layout/ui-store";
import { LocaleProvider } from "@/lib/i18n/client";
import { CLIENT_NAMESPACES, pickNamespaces } from "@/lib/i18n/dictionaries";
import { LOCALES } from "@/lib/i18n/locales";
import { getI18n, ogDefaults } from "@/lib/i18n/server";
import "../globals.css";

// Polices hébergées localement (SIL OFL 1.1), identiques au thème Hyvä.
const inter = localFont({
  src: "../fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});
const fraunces = localFont({
  src: [
    { path: "../fonts/fraunces-latin-opsz-normal.woff2", style: "normal" },
    { path: "../fonts/fraunces-latin-opsz-italic.woff2", style: "italic" },
  ],
  variable: "--font-fraunces",
  weight: "100 900",
  display: "swap",
});
const playfair = localFont({
  src: "../fonts/playfair-display-latin-wght-normal.woff2",
  variable: "--font-playfair",
  weight: "400 900",
  display: "swap",
});

/** Les 7 langues sont prérendues ; le proxy (src/proxy.ts) sert le français sans préfixe (/polos → /fr/polos). */
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

/*
 * Adresses canoniques et Open Graph relatives (alternates.canonical: "/polos"…) : résolues sur SITE_URL (adresse
 * publique du front, ex. https://www.exemple.fr) quand elle est définie ; sinon Next utilise l'adresse locale.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { lang, d } = await getI18n();
  return {
    ...(process.env.SITE_URL ? { metadataBase: new URL(process.env.SITE_URL) } : {}),
    title: { default: d.meta.siteTitle, template: "%s | MYCA" },
    description: d.meta.siteDescription,
    openGraph: ogDefaults(lang),
  };
}

export const viewport: Viewport = {
  themeColor: "#0a1428",
  viewportFit: "cover",
};

/**
 * Racine (une par langue) : polices, métadonnées, langue et état d'interface. Chaque espace a son habillage dans son
 * groupe de routes : (shop) site public, (account) espace client, (partner) espace partenaire.
 */
export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const { lang, d } = await getI18n();
  return (
    <html lang={lang} className={`${inter.variable} ${fraunces.variable} ${playfair.variable}`}>
      <body className="myca-public flex min-h-dvh flex-col">
        <LocaleProvider lang={lang} dict={pickNamespaces(d, CLIENT_NAMESPACES)}>
          <UiProvider>
            <Suspense fallback={null}>
              <PathnameSync />
            </Suspense>
            <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-surface focus:p-3">
              {d.common.skipToContent}
            </a>
            {children}
          </UiProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
