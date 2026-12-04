import type { Metadata } from "next";
import { NotFoundView } from "@/components/layout/not-found-view";

export const metadata: Metadata = { title: "Page introuvable" };

/**
 * 404 levée dans le site public (notFound() de la route [...slug], etc.) : la mise en page (shop) fournit déjà
 * l'habillage ; sans ce fichier, la 404 racine (qui l'ajoute aussi) s'affichait avec un double en-tête et pied de page.
 */
export default function ShopNotFound() {
  return <NotFoundView />;
}
