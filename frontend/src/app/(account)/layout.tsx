import { AccountNav } from "@/components/account/account-nav";

/**
 * Coque de l'espace client : menu latéral + contenu. Statique (prérendue) ; chaque page lit la session
 * dans sa propre zone Suspense. L'accès sans session est déjà renvoyé vers la connexion par src/proxy.ts.
 */
export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-site py-4 md:py-6">
      <div className="grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
        <AccountNav />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
