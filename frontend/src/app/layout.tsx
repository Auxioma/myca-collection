import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Suspense } from "react";
import { PathnameSync, UiProvider } from "@/components/layout/ui-store";
import "./globals.css";

// Polices hébergées localement (SIL OFL 1.1), identiques au thème Hyvä.
const inter = localFont({
  src: "./fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});
const fraunces = localFont({
  src: [
    { path: "./fonts/fraunces-latin-opsz-normal.woff2", style: "normal" },
    { path: "./fonts/fraunces-latin-opsz-italic.woff2", style: "italic" },
  ],
  variable: "--font-fraunces",
  weight: "100 900",
  display: "swap",
});
const playfair = localFont({
  src: "./fonts/playfair-display-latin-wght-normal.woff2",
  variable: "--font-playfair",
  weight: "400 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "MYCA – L’élégance sportive", template: "%s | MYCA" },
  description: "Polos, tee-shirts et casquettes en maille premium. Une marque française née du voyage.",
};

export const viewport: Viewport = {
  themeColor: "#0a1428",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${inter.variable} ${fraunces.variable} ${playfair.variable}`}>
      <body className="myca-public flex min-h-dvh flex-col">
        <UiProvider>
          <Suspense fallback={null}>
            <PathnameSync />
          </Suspense>
          <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-surface focus:p-3">
            Aller au contenu
          </a>
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
          <BottomNav />
        </UiProvider>
      </body>
    </html>
  );
}
