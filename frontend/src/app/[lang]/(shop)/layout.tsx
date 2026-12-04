import { ShopChrome } from "@/components/layout/shop-chrome";

/** Site public : en-tête, méga-menu, pied de page et barre de navigation mobile. */
export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return <ShopChrome>{children}</ShopChrome>;
}
