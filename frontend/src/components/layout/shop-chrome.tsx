import { Header } from "./header";
import { Footer } from "./footer";
import { BottomNav } from "./bottom-nav";

/**
 * Habillage du site public : en-tête, contenu, pied de page et barre de navigation mobile.
 * myca-shop : rayons resserrés propres au site public (globals.css).
 */
export function ShopChrome({ children }: { children: React.ReactNode }) {
  return (
    <div className="myca-shop myca-with-bottom-nav flex flex-1 flex-col">
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}
