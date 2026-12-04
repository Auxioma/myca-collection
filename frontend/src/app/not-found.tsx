import { ShopChrome } from "@/components/layout/shop-chrome";
import { NotFoundView } from "@/components/layout/not-found-view";

/** 404 avec l'habillage du site public (rendue dans la seule mise en page racine). */
export default function NotFound() {
  return (
    <ShopChrome>
      <NotFoundView />
    </ShopChrome>
  );
}
