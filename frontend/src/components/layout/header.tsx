import { Suspense } from "react";
import { getCategoriesByUrlKeys, getMenu } from "@/lib/catalog";
import { getCartQuantity } from "@/lib/cart";
import { HEADER_REASSURANCE, PRODUCT_TYPE_KEYS } from "@/lib/site";
import { Icon } from "@/components/icon";
import { Logo } from "./logo";
import { DesktopNav } from "./desktop-nav";
import { MobileDrawer } from "./mobile-drawer";
import { HeaderActions } from "./header-actions";
import { SearchPanel } from "./search-panel";

async function CartCount() {
  const quantity = await getCartQuantity();
  if (!quantity) return null;
  return (
    <span className="absolute top-1 left-6 rounded-pill bg-brand-red px-[5px] py-px text-[10px] leading-3 font-bold text-white tabular-nums lg:-top-0.5 lg:left-[18px]">
      {quantity}
      <span className="sr-only"> article{quantity > 1 ? "s" : ""} dans le panier</span>
    </span>
  );
}

/** En-tête du site public : barre principale (menu, logo, actions) et bandeau de réassurance. */
export async function Header() {
  const [menu, productTypes] = await Promise.all([getMenu(), getCategoriesByUrlKeys(PRODUCT_TYPE_KEYS)]);

  return (
    <header className="relative z-30 w-full">
      <div className="relative flex items-center bg-shell px-1 py-2 text-white md:gap-2 md:px-6 lg:gap-10 lg:py-3.5 xl:px-10">
        <MobileDrawer items={menu} />
        <Logo />
        <DesktopNav items={menu} productTypes={productTypes} />
        <HeaderActions
          cartBadge={
            <Suspense fallback={null}>
              <CartCount />
            </Suspense>
          }
        />
      </div>

      <section className="border-b border-line bg-surface-subtle" aria-label="Nos engagements">
        <ul className="flex snap-x snap-mandatory overflow-x-auto lg:justify-center lg:gap-6 lg:overflow-visible lg:px-6 xl:gap-12">
          {HEADER_REASSURANCE.map((item, i) => (
            <li key={item.title} className="contents">
              {i > 0 && <span className="hidden h-7 w-px shrink-0 self-center bg-line-strong lg:block" aria-hidden="true" />}
              <span className="flex min-w-full shrink-0 snap-start items-center justify-center gap-2.5 px-4 py-2.5 lg:min-w-0 lg:px-0">
                <Icon name={item.icon} className="shrink-0 text-fg" />
                <span className="flex flex-col">
                  <span className="text-[13px] leading-[18px] font-semibold text-fg">{item.title}</span>
                  <span className="text-xs leading-4 text-fg-secondary">{item.text}</span>
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <SearchPanel />
    </header>
  );
}
