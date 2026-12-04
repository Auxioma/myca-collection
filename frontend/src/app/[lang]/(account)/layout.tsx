import type { Viewport } from "next";
import { AccountNav } from "@/components/account/account-nav";
import { AccountFooter, AccountHeader } from "@/components/account/account-chrome";
import { BottomNav } from "@/components/layout/bottom-nav";
import { isLoyaltyEnabled } from "@/lib/loyalty";

export const viewport: Viewport = { themeColor: "#0a2a1e" };

/**
 * Coque de l'espace client (Hyvä customer_account.xml) : en-tête et pied de page dédiés, menu latéral + contenu,
 * identité « client » (vert et or) posée par la classe myca-client dès le rendu serveur. Statique (prérendue) ;
 * chaque page lit la session dans sa propre zone Suspense. Sans session : src/proxy.ts renvoie vers la connexion.
 * La barre de navigation mobile reste affichée, comme dans Hyvä.
 */
export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  // Donnée publique mise en cache : n'empêche pas le prérendu de la coque.
  const loyalty = await isLoyaltyEnabled().catch(() => true);
  return (
    <div className="myca-client myca-with-bottom-nav flex flex-1 flex-col bg-surface-page">
      <AccountHeader />
      <main id="main" className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-4">
        <div className="grid gap-4 lg:grid-cols-[268px_minmax(0,1fr)]">
          <AccountNav loyalty={loyalty} />
          <div className="min-w-0">{children}</div>
        </div>
      </main>
      <AccountFooter />
      <BottomNav />
    </div>
  );
}
