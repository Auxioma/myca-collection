import { Suspense } from "react";
import { getCategoriesByUrlKeys, getMenu } from "@/lib/catalog";
import { getCartQuantity } from "@/lib/cart";
import { HEADER_REASSURANCE, PRODUCT_TYPE_KEYS } from "@/lib/site";
import { getI18n } from "@/lib/i18n/server";
import { Icon } from "@/components/icon";
import { Logo } from "./logo";
import { DesktopNav } from "./desktop-nav";
import { MobileDrawer } from "./mobile-drawer";
import { HeaderActions, SearchButton } from "./header-actions";
import { HeaderObserver } from "./header-observer";
import { SearchPanel } from "./search-panel";

async function CartCount() {
  const [quantity, { d, tn }] = await Promise.all([getCartQuantity(), getI18n()]);
  if (!quantity) return null;
  return (
    <span className="absolute top-1.5 right-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-pill bg-brand-red px-1 text-[10px] leading-none font-bold text-white tabular-nums ring-2 ring-surface">
      <span aria-hidden="true">{quantity}</span>
      <span className="sr-only">{tn(d.header.cartCount, quantity)}</span>
    </span>
  );
}

/** Bandeau d'annonce : les engagements de lib/site.ts, en fondu successif en mobile, alignés en desktop. */
async function AnnouncementBar() {
  const { d } = await getI18n();
  return (
    <section aria-label={d.common.ourCommitments} className="bg-shell text-white">
      <ul className="relative mx-auto flex h-8 max-w-[1600px] items-center justify-center overflow-hidden px-4 lg:h-9 lg:gap-12 lg:px-10">
        {HEADER_REASSURANCE.map((item) => (
          <li key={item.key} className="myca-announce-item flex items-center justify-center gap-2 lg:static">
            <Icon name={item.icon} size={14} className="shrink-0 text-gold-400" />
            <span className="truncate text-[11px] leading-4 font-medium tracking-[0.12em] uppercase lg:overflow-visible">
              {d.reassurance[item.key].title}
            </span>
            <span className="sr-only 2xl:not-sr-only 2xl:text-[11px] 2xl:leading-4 2xl:whitespace-nowrap 2xl:text-white/60">{d.reassurance[item.key].text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * En-tête du site public, façon maison de mode :
 * bandeau d'annonce (défile avec la page), puis en-tête collant composé
 * - d'une barre principale : recherche à gauche, logo centré, compte / favoris / panier à droite
 *   (en mobile : menu et recherche, logo, panier) ;
 * - d'une rangée de menu pleine largeur (≥ 1024 px) avec le méga-menu « Collections ».
 * En ≥ 1024 px, l'en-tête colle avec un décalage négatif égal à la barre principale : au défilement, seule
 * la rangée du menu reste visible et accueille le petit logo et les actions (HeaderObserver), sans saut de page.
 */
export async function Header() {
  const [menu, productTypes] = await Promise.all([getMenu(), getCategoriesByUrlKeys(PRODUCT_TYPE_KEYS)]);
  const cartBadge = (
    <Suspense fallback={null}>
      <CartCount />
    </Suspense>
  );
  const compactOnly =
    "invisible opacity-0 transition-[opacity,visibility] duration-200 group-data-[compact]/header:visible group-data-[compact]/header:opacity-100";

  return (
    <>
      <AnnouncementBar />
      <HeaderObserver />
      <header className="group/header sticky top-0 z-30 w-full bg-surface text-fg transition-shadow duration-200 data-[stuck]:shadow-[0_1px_0_0_var(--myca-border-default),0_8px_24px_-16px_rgb(15_27_53/0.35)] lg:-top-20">
        <div className="relative border-b border-line">
          <div className="mx-auto grid h-14 max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-1 md:px-4 lg:h-20 lg:px-10">
            <div className="flex items-center">
              <MobileDrawer items={menu} />
              <SearchButton className="lg:hidden" />
              <SearchButton variant="field" className="hidden lg:flex" />
            </div>
            <Logo tone="dark" className="max-lg:origin-center max-lg:scale-[0.82]" />
            <HeaderActions cartBadge={cartBadge} shortcut />
          </div>
          <span data-header-compact-sentinel="" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-3 h-px" />
        </div>

        <div className="relative hidden border-b border-line lg:block">
          <div className="mx-auto grid h-12 max-w-[1600px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center px-10">
            <div className={`flex items-center ${compactOnly}`}>
              <Logo tone="dark" size="sm" className="-ms-1" />
            </div>
            <DesktopNav items={menu} productTypes={productTypes} />
            <HeaderActions cartBadge={cartBadge} withSearch className={`-me-2 ${compactOnly}`} />
          </div>
        </div>

        <SearchPanel />
      </header>
    </>
  );
}
