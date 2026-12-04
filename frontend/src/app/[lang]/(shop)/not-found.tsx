import type { Metadata } from "next";
import { NotFoundView } from "@/components/layout/not-found-view";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { d } = await getI18n();
  return { title: d.meta.notFoundTitle };
}

/**
 * 404 levée dans le site public (notFound() de la route [...slug], etc.) : la mise en page (shop) fournit déjà
 * l'habillage ; sans ce fichier, la 404 racine (qui l'ajoute aussi) s'affichait avec un double en-tête et pied de page.
 */
export default function ShopNotFound() {
  return <NotFoundView />;
}
