import { FunnelFooter, FunnelHeader } from "@/components/checkout/funnel-chrome";

/** Tunnel de commande : en-tête épuré (logo, paiement sécurisé, aide), sans méga-menu ni barre mobile. */
export default function FunnelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <FunnelHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <FunnelFooter />
    </div>
  );
}
