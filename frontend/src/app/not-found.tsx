import Link from "next/link";
import { ShopChrome } from "@/components/layout/shop-chrome";

/** 404 avec l'habillage du site public (rendue dans la seule mise en page racine). */
export default function NotFound() {
  return (
    <ShopChrome>
      <div className="container-site flex flex-col items-center gap-4 py-20 text-center">
        <p className="text-xs font-semibold tracking-[0.18em] text-accent-text uppercase">Erreur 404</p>
        <h1 className="text-[34px] leading-10 font-semibold">Cette page n’existe pas</h1>
        <p className="max-w-md text-fg-secondary">
          Le lien est peut-être erroné ou la page a été déplacée. Continuez vos achats depuis l’accueil ou nos collections.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/" className="inline-flex min-h-11 items-center rounded-md bg-accent px-5 text-sm font-semibold text-on-accent">
            Retour à l’accueil
          </Link>
          <Link href="/collections" className="inline-flex min-h-11 items-center rounded-md border border-line-strong px-5 text-sm font-semibold">
            Nos collections
          </Link>
        </div>
      </div>
    </ShopChrome>
  );
}
