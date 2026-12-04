import type { Metadata } from "next";
import { ShopChrome } from "@/components/layout/shop-chrome";
import { NotFoundView } from "@/components/layout/not-found-view";

export const metadata: Metadata = { title: "Page introuvable", robots: { index: false } };

/** 404 avec l'habillage du site public (rendue dans la seule mise en page racine). */
export default function NotFound() {
  return (
    <ShopChrome>
      <NotFoundView />
    </ShopChrome>
  );
}
