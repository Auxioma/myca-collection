import Link from "@/components/i18n/link";
import { cacheLife } from "next/cache";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/layout/logo";

/** En-tête épuré du tunnel (Magento_Theme::html/header-checkout.phtml) : logo, paiement sécurisé, aide. Sans navigation. */
export function FunnelHeader() {
  return (
    <header className="bg-shell text-white">
      <div className="container-site flex items-center gap-5 py-2 md:py-3.5">
        <Logo />
        <p className="ms-auto flex items-center gap-2 text-[13px] leading-[18px] font-semibold">
          <Icon name="lock" size={18} className="shrink-0" />
          <span className="hidden sm:inline">Paiement 100 % sécurisé</span>
          <span className="sm:hidden">Sécurisé</span>
        </p>
        <span className="hidden h-6 w-px bg-white md:block" aria-hidden="true" />
        <Link href="/contact" className="hidden min-h-11 items-center gap-2 text-[13px] leading-[18px] hover:underline md:flex">
          <Icon name="headset" size={18} className="shrink-0" />
          Besoin d’aide ? Service client
        </Link>
      </div>
    </header>
  );
}

async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

/** Pied de page du tunnel (thème Myca/checkout, myca-footer.phtml) : mentions utiles seulement. */
export function FunnelFooter() {
  return (
    <footer className="mt-10 bg-shell text-white">
      <div className="container-site flex flex-wrap items-center justify-center gap-x-6 gap-y-1 py-4 text-[13px] leading-[18px]">
        <span>© <Year /> MYCA – Tous droits réservés.</span>
        <Link href="/cgv" className="inline-flex min-h-11 items-center hover:underline">CGV</Link>
        <Link href="/contact" className="inline-flex min-h-11 items-center hover:underline">Besoin d’aide ? Service client</Link>
      </div>
    </footer>
  );
}
