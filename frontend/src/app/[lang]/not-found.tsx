import type { Metadata } from "next";
import { ShopChrome } from "@/components/layout/shop-chrome";
import { NotFoundView } from "@/components/layout/not-found-view";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { d } = await getI18n();
  return { title: d.meta.notFoundTitle, robots: { index: false } };
}

/** 404 avec l'habillage du site public (rendue dans la seule mise en page racine). */
export default function NotFound() {
  return (
    <ShopChrome>
      <NotFoundView />
    </ShopChrome>
  );
}
